
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";

type Balance = {
  company: string;
  balance: number;
};

type Transaction = {
  id: string;
  company: string;
  amount: number;
  description: string;
  created_at: string;
};

export default function PointsPage() {
  const router = useRouter();
  const [balances, setBalances] = useState<Balance[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadPoints() {
      const supabase = createClient();

      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/login");
        return;
      }

      const [balanceResult, transactionResult] = await Promise.all([
        supabase
          .from("point_balances")
          .select("company,balance")
          .eq("member_id", user.id),

        supabase
          .from("point_transactions")
          .select("id,company,amount,description,created_at")
          .eq("member_id", user.id)
          .order("created_at", { ascending: false })
          .limit(50)
      ]);

      if (balanceResult.error || transactionResult.error) {
        setMessage("積分資料讀取失敗，請稍後再試。");
      } else {
        setBalances(balanceResult.data || []);
        setTransactions(transactionResult.data || []);
      }

      setLoading(false);
    }

    loadPoints();
  }, [router]);

  function getBalance(company: string) {
    return balances.find(item => item.company === company)?.balance ?? 0;
  }

  if (loading) {
    return <main style={{ padding: 30 }}>積分資料載入中...</main>;
  }

  return (
    <main style={{
      minHeight: "100vh",
      padding: 24,
      background: "linear-gradient(135deg,#fce7f3,#ede9fe)",
      color: "#51345f"
    }}>
      <h1 style={{ color: "#a34fc2" }}>SYNO</h1>
      <h2>積分中心</h2>
      <p>你的會員積分與交易紀錄</p>

      <section style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit,minmax(140px,1fr))",
        gap: 16,
        marginTop: 24
      }}>
        {["NOVA", "SY"].map(company => (
          <div key={company} style={{
            background: "white",
            padding: 24,
            borderRadius: 20,
            textAlign: "center"
          }}>
            <h3>{company} 積分</h3>
            <strong style={{
              fontSize: 32,
              color: "#a34fc2"
            }}>
              {getBalance(company).toLocaleString()}
            </strong>
            <p>Points</p>
          </div>
        ))}
      </section>

      <section style={{
        background: "white",
        padding: 22,
        borderRadius: 20,
        marginTop: 24
      }}>
        <h3>積分交易紀錄</h3>

        {message && <p>{message}</p>}

        {transactions.length === 0 ? (
          <p>目前還沒有積分交易紀錄。</p>
        ) : (
          transactions.map(item => (
            <div key={item.id} style={{
              padding: "14px 0",
              borderBottom: "1px solid #f0e1f3"
            }}>
              <div style={{
                display: "flex",
                justifyContent: "space-between",
                gap: 12
              }}>
                <strong>{item.company}</strong>
                <strong style={{
                  color: item.amount >= 0 ? "#269b70" : "#d65c83"
                }}>
                  {item.amount > 0 ? "+" : ""}
                  {item.amount.toLocaleString()}
                </strong>
              </div>

              <p style={{ margin: "6px 0" }}>
                {item.description || "積分異動"}
              </p>

              <small style={{ color: "#9b83a3" }}>
                {new Date(item.created_at).toLocaleString("zh-TW")}
              </small>
            </div>
          ))
        )}
      </section>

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
