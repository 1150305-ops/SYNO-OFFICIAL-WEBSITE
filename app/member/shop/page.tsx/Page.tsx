
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";

type Product = {
  id: string;
  company: string;
  name: string;
  description: string;
  image_url: string;
  points_price: number;
  stock: number;
  is_active: boolean;
};

type Redemption = {
  id: string;
  member_id: string;
  product_name: string;
  company: string;
  points_spent: number;
  status: string;
  created_at: string;
};

const supabase = createClient();

const panel: React.CSSProperties = {
  background: "white",
  border: "1px solid #eee3f5",
  borderRadius: 18,
  padding: 18,
  marginBottom: 16,
};

const field: React.CSSProperties = {
  width: "100%",
  padding: 12,
  border: "1px solid #e4d7ed",
  borderRadius: 10,
  marginTop: 7,
  marginBottom: 12,
  boxSizing: "border-box",
};

const button: React.CSSProperties = {
  background: "linear-gradient(120deg,#bd8be8,#e9a8d8)",
  color: "white",
  border: 0,
  borderRadius: 12,
  padding: "11px 17px",
  fontWeight: 700,
  cursor: "pointer",
};

export default function ShopPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [records, setRecords] = useState<Redemption[]>([]);
  const [userId, setUserId] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [company, setCompany] = useState("NOVA");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [price, setPrice] = useState("100");
  const [stock, setStock] = useState("10");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  async function loadData() {
    setLoading(true);

    const { data: auth } = await supabase.auth.getUser();

    if (!auth.user) {
      setMessage("請先登入會員帳號。");
      setLoading(false);
      return;
    }

    setUserId(auth.user.id);

    const { data: adminResult } = await supabase.rpc("is_nova_admin");
    const admin = adminResult === true;
    setIsAdmin(admin);

    const { data: productData, error: productError } = await supabase
      .from("shop_products")
      .select("*")
      .eq("is_active", true)
      .order("created_at", { ascending: false });

    if (productError) setMessage(productError.message);
    else setProducts((productData || []) as Product[]);

    let recordQuery = supabase
      .from("redemptions")
      .select("*")
      .order("created_at", { ascending: false });

    if (!admin) recordQuery = recordQuery.eq("member_id", auth.user.id);

    const { data: recordData, error: recordError } = await recordQuery;

    if (recordError) setMessage(recordError.message);
    else setRecords((recordData || []) as Redemption[]);

    setLoading(false);
  }

  useEffect(() => {
    void loadData();
  }, []);

  async function redeem(productId: string) {
    if (!userId) return;

    const confirmed = window.confirm("確定要兌換這項商品嗎？");
    if (!confirmed) return;

    setMessage("");

    const { error } = await supabase.rpc(
      "redeem_shop_product",
      { p_product_id: productId }
    );

    if (error) {
      setMessage("兌換失敗：" + error.message);
      return;
    }

    setMessage("兌換申請已成功送出！");
    await loadData();
  }

  async function addProduct() {
    if (!name.trim()) {
      setMessage("請輸入商品名稱。");
      return;
    }

    const points = Number(price);
    const quantity = Number(stock);

    if (!Number.isInteger(points) || points <= 0) {
      setMessage("積分價格必須是大於 0 的整數。");
      return;
    }

    if (!Number.isInteger(quantity) || quantity < 0) {
      setMessage("庫存必須是大於或等於 0 的整數。");
      return;
    }

    const { error } = await supabase.from("shop_products").insert({
      company,
      name: name.trim(),
      description,
      image_url: imageUrl,
      points_price: points,
      stock: quantity,
      is_active: true,
    });

    if (error) {
      setMessage("新增失敗：" + error.message);
      return;
    }

    setName("");
    setDescription("");
    setImageUrl("");
    setMessage("商品已新增！");
    await loadData();
  }

  async function reviewRedemption(id: string, approve: boolean) {
    const action = approve ? "核准" : "拒絕";

    if (!window.confirm(`確定要${action}這筆兌換申請嗎？`)) return;

    const { error } = await supabase.rpc("process_redemption", {
      p_redemption_id: id,
      p_approve: approve,
    });

    if (error) {
      setMessage("審核失敗：" + error.message);
      return;
    }

    setMessage(`已${action}兌換申請。`);
    await loadData();
  }

  if (loading) {
    return <main style={{ padding: 24 }}>商城載入中……</main>;
  }

  return (
    <main style={{
      maxWidth: 900,
      margin: "auto",
      padding: 20,
      color: "#493653",
      minHeight: "100vh",
      background: "#fcf8ff"
    }}>
      <header style={{ marginBottom: 24 }}>
        <p style={{ color: "#b17acb", letterSpacing: 3 }}>SYNO OFFICIAL</p>
        <h1 style={{ fontSize: 30, marginBottom: 5 }}>積分商城</h1>
        <p style={{ color: "#927e9c" }}>
          使用累積積分，兌換專屬會員福利。
        </p>
      </header>

      {message && (
        <div style={{
          ...panel,
          background: "#f8efff",
          color: "#74478c"
        }}>
          {message}
        </div>
      )}

      {isAdmin && (
        <section style={panel}>
          <h2>管理員｜新增商品</h2>

          <label>所屬公司</label>
          <select
            style={field}
            value={company}
            onChange={e => setCompany(e.target.value)}
          >
            <option value="NOVA">NOVA</option>
            <option value="SY">SY</option>
            <option value="NSY">NSY</option>
          </select>

          <label>商品名稱</label>
          <input
            style={field}
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="例如：藝人限定小卡"
          />

          <label>商品介紹</label>
          <textarea
            style={field}
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="輸入商品介紹"
          />

          <label>商品圖片網址</label>
          <input
            style={field}
            value={imageUrl}
            onChange={e => setImageUrl(e.target.value)}
            placeholder="https://..."
          />

          <label>兌換積分</label>
          <input
            style={field}
            type="number"
            min="1"
            value={price}
            onChange={e => setPrice(e.target.value)}
          />

          <label>庫存</label>
          <input
            style={field}
            type="number"
            min="0"
            value={stock}
            onChange={e => setStock(e.target.value)}
          />

          <button style={button} onClick={addProduct}>
            新增商品
          </button>
        </section>
      )}

      <section>
        <h2>商品列表</h2>

        {products.length === 0 && (
          <div style={panel}>目前尚無上架商品。</div>
        )}

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))",
          gap: 14
        }}>
          {products.map(product => (
            <article key={product.id} style={{
              ...panel,
              margin: 0
            }}>
              {product.image_url && (
                <img
                  src={product.image_url}
                  alt={product.name}
                  style={{
                    width: "100%",
                    height: 160,
                    objectFit: "cover",
                    borderRadius: 12
                  }}
                />
              )}

              <p style={{ color: "#b17acb", fontSize: 12 }}>
                {product.company}
              </p>

              <h3>{product.name}</h3>
              <p style={{ color: "#897a91" }}>
                {product.description}
              </p>

              <p>
                <strong>{product.points_price} 積分</strong>
              </p>

              <p>剩餘庫存：{product.stock}</p>

              <button
                style={{
                  ...button,
                  opacity: product.stock <= 0 ? 0.5 : 1
                }}
                disabled={product.stock <= 0}
                onClick={() => redeem(product.id)}
              >
                {product.stock <= 0 ? "暫時缺貨" : "立即兌換"}
              </button>
            </article>
          ))}
        </div>
      </section>

      <section style={{ marginTop: 30 }}>
        <h2>{isAdmin ? "所有兌換申請" : "我的兌換紀錄"}</h2>

        {records.length === 0 && (
          <div style={panel}>目前沒有兌換紀錄。</div>
        )}

        {records.map(record => (
          <article key={record.id} style={panel}>
            <h3>{record.product_name}</h3>
            <p>公司：{record.company}</p>
            <p>使用積分：{record.points_spent}</p>
            {isAdmin && <p>會員 ID：{record.member_id}</p>}
            <p>
              狀態：
              {record.status === "pending" ? "待審核" :
               record.status === "approved" ? "已核准" : "已拒絕"}
            </p>
            <small>
              {new Date(record.created_at).toLocaleString("zh-TW")}
            </small>

            {isAdmin && record.status === "pending" && (
              <div style={{
                display: "flex",
                gap: 10,
                marginTop: 12
              }}>
                <button
                  style={button}
                  onClick={() => reviewRedemption(record.id, true)}
                >
                  核准
                </button>
                <button
                  style={{
                    ...button,
                    background: "#999"
                  }}
                  onClick={() => reviewRedemption(record.id, false)}
                >
                  拒絕
                </button>
              </div>
            )}
          </article>
        ))}
      </section>
    </main>
  );
}
