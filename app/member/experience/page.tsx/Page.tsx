
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/utils/supabase/client";

const levels = [
  { level: 1, exp: 0, title: "新星" },
  { level: 2, exp: 1000, title: "初級" },
  { level: 3, exp: 2500, title: "成長" },
  { level: 4, exp: 4500, title: "熟練" },
  { level: 5, exp: 7000, title: "進階" },
  { level: 6, exp: 10000, title: "精英" },
  { level: 7, exp: 14000, title: "資深" },
  { level: 8, exp: 19000, title: "菁英" },
  { level: 9, exp: 25000, title: "大師" },
  { level: 10, exp: 32000, title: "傳奇" },
];

export default function ExperiencePage() {
  const [exp, setExp] = useState(0);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        window.location.href = "/login";
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("experience_points")
        .eq("id", user.id)
        .single();

      const total = Number(profile?.experience_points ?? 0);
      setExp(total);

      const { data } = await supabase
        .from("experience_transactions")
        .select("id, amount, reason, source, created_at")
        .eq("member_id", user.id)
        .order("created_at", { ascending: false })
        .limit(50);

      setHistory(data ?? []);
      setLoading(false);
    }

    load();
  }, []);

  const current = [...levels].reverse().find(
    (item) => exp >= item.exp
  ) ?? levels[0];

  const next = levels.find(
    (item) => item.level === current.level + 1
  );

  const progress = next
    ? Math.min(
        100,
        ((exp - current.exp) / (next.exp - current.exp)) * 100
      )
    : 100;

  if (loading) {
    return <main className="experience-page">載入中...</main>;
  }

  return (
    <main className="experience-page">
      <Link href="/member" className="back-link">
        ← 返回會員中心
      </Link>

      <header className="experience-header">
        <p>SYNO MEMBER CENTER</p>
        <h1>經驗值中心</h1>
        <span>YOUR GROWTH JOURNEY</span>
      </header>

      <section className="experience-card">
        <p>目前等級</p>
        <h2>Lv.{current.level}</h2>
        <h3>{current.title}</h3>

        <div className="exp-total">
          {exp.toLocaleString()} EXP
        </div>

        <div className="exp-track">
          <div
            className="exp-fill"
            style={{ width: `${progress}%` }}
          />
        </div>

        <p className="exp-next">
          {next
            ? `距離 Lv.${next.level} 還差 ${(next.exp - exp).toLocaleString()} EXP`
            : "已達最高等級！"}
        </p>
      </section>

      <section className="level-list">
        <h2>等級進度</h2>
        {levels.map((item) => (
          <div className="level-row" key={item.level}>
            <strong>Lv.{item.level}</strong>
            <span>{item.title}</span>
            <span>{item.exp.toLocaleString()} EXP</span>
            {exp >= item.exp ? "✓" : ""}
          </div>
        ))}
      </section>

      <section className="exp-history">
        <h2>經驗值紀錄</h2>
        {history.length === 0 ? (
          <p>目前還沒有經驗值紀錄。</p>
        ) : (
          history.map((item) => (
            <div className="history-row" key={item.id}>
              <div>
                <strong>{item.reason}</strong>
                <small>
                  {new Date(item.created_at).toLocaleString("zh-TW")}
                </small>
              </div>
              <strong className={item.amount >= 0 ? "positive" : "negative"}>
                {item.amount > 0 ? "+" : ""}
                {item.amount} EXP
              </strong>
            </div>
          ))
        )}
      </section>
    </main>
  );
}
