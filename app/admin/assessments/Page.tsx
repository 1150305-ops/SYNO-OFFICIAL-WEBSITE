
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";

type Submission = {
  id: string;
  member_id: string;
  company: string;
  audio_path: string;
  title: string;
  status: string;
  score: number | null;
  submitted_at: string;
  audioUrl?: string;
};

function getGrade(score: number) {
  if (score >= 95) return "SS";
  if (score >= 90) return "S";
  if (score >= 80) return "A";
  if (score >= 70) return "B";
  if (score >= 60) return "C";
  if (score >= 40) return "D";
  return "F";
}

export default function AdminAssessmentsPage() {
  const router = useRouter();
  const [items, setItems] = useState<Submission[]>([]);
  const [scores, setScores] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [savingId, setSavingId] = useState("");

  const loadSubmissions = useCallback(async () => {
    const supabase = createClient();

    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      router.replace("/login");
      return;
    }

    const { data: isAdmin, error: adminError } =
      await supabase.rpc("is_nova_admin");

    if (adminError || !isAdmin) {
      setMessage("你沒有管理員權限，無法進入此頁面。");
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("audio_submissions")
      .select("id,member_id,company,audio_path,title,status,score,submitted_at")
      .order("submitted_at", { ascending: false })
      .limit(100);

    if (error) {
      setMessage("讀取考核資料失敗：" + error.message);
      setLoading(false);
      return;
    }

    const submissions = data || [];

    const withUrls = await Promise.all(
      submissions.map(async (item) => {
        const { data: signed } = await supabase.storage
          .from("nova-sy-audio")
          .createSignedUrl(item.audio_path, 3600);

        return {
          ...item,
          audioUrl: signed?.signedUrl
        };
      })
    );

    setItems(withUrls);
    setLoading(false);
  }, [router]);

  useEffect(() => {
    loadSubmissions();
  }, [loadSubmissions]);

  async function submitScore(id: string) {
    const score = Number(scores[id]);

    if (!Number.isInteger(score) || score < 0 || score > 100) {
      setMessage("請輸入 0 至 100 的整數分數。");
      return;
    }

    setSavingId(id);
    setMessage("");

    const supabase = createClient();

    const { error } = await supabase.rpc("score_audio_submission", {
      p_submission_id: id,
      p_score: score
    });

    if (error) {
      setMessage("評分失敗：" + error.message);
    } else {
      setMessage(`評分成功！成績：${score} 分，等級：${getGrade(score)}`);
      await loadSubmissions();
    }

    setSavingId("");
  }

  if (loading) {
    return <main style={{ padding: 30 }}>正在載入考核資料...</main>;
  }

  return (
    <main style={{
      minHeight: "100vh",
      padding: 24,
      background: "linear-gradient(135deg,#fce7f3,#ede9fe)",
      color: "#51345f"
    }}>
      <h1 style={{ color: "#a34fc2" }}>SYNO</h1>
      <h2>管理員考核評分中心</h2>
      <p>會員唱歌考核音檔與成績管理</p>

      {message && (
        <p style={{
          background: "white",
          padding: 14,
          borderRadius: 12
        }}>
          {message}
        </p>
      )}

      {items.length === 0 ? (
        <section style={{
          background: "white",
          padding: 24,
          borderRadius: 18
        }}>
          目前沒有考核提交紀錄。
        </section>
      ) : (
        items.map(item => (
          <section key={item.id} style={{
            background: "white",
            padding: 22,
            borderRadius: 18,
            marginTop: 18
          }}>
            <h3>{item.title}</h3>

            <p>會員 ID：{item.member_id}</p>
            <p>所屬公司：{item.company}</p>
            <p>
              提交時間：
              {new Date(item.submitted_at).toLocaleString("zh-TW")}
            </p>

            {item.audioUrl ? (
              <audio
                controls
                src={item.audioUrl}
                style={{ width: "100%", margin: "12px 0" }}
              />
            ) : (
              <p>音檔無法載入，請檢查儲存空間權限。</p>
            )}

            {item.status === "scored" ? (
              <p style={{ color: "#269b70", fontWeight: "bold" }}>
                已評分：{item.score} 分（{getGrade(item.score ?? 0)}）
              </p>
            ) : (
              <>
                <label>輸入考核分數（0～100）</label>

                <input
                  type="number"
                  min="0"
                  max="100"
                  step="1"
                  value={scores[item.id] || ""}
                  onChange={e => setScores(previous => ({
                    ...previous,
                    [item.id]: e.target.value
                  }))}
                  placeholder="請輸入分數"
                  style={{
                    display: "block",
                    width: "100%",
                    padding: 12,
                    margin: "10px 0",
                    border: "1px solid #e5c7ef",
                    borderRadius: 10,
                    boxSizing: "border-box"
                  }}
                />

                <p>
                  預計等級：
                  {scores[item.id] !== undefined &&
                  scores[item.id] !== "" &&
                  Number.isInteger(Number(scores[item.id])) &&
                  Number(scores[item.id]) >= 0 &&
                  Number(scores[item.id]) <= 100
                    ? getGrade(Number(scores[item.id]))
                    : "尚未輸入"}
                </p>

                <button
                  disabled={savingId === item.id}
                  onClick={() => submitScore(item.id)}
                  style={{
                    padding: 13,
                    border: 0,
                    borderRadius: 12,
                    background: "#b65fcf",
                    color: "white"
                  }}
                >
                  {savingId === item.id ? "儲存中..." : "提交評分"}
                </button>
              </>
            )}
          </section>
        ))
      )}

      <button
        onClick={() => router.push("/member")}
        style={{
          marginTop: 24,
          padding: 13,
          border: 0,
          borderRadius: 12,
          background: "#b65fcf",
          color: "white"
        }}
      >
        返回會員中心
      </button>
    </main>
  );
}
