"""Bản đồ Chất khí: tách ngân hàng gốc -> cau-hoi.json + hinh/*.webp (cùng thư mục này)
Chỉ giữ câu hỏi, đáp án, hình; thêm chủ đề (8 nhóm) và bậc khó (1-4).
Chạy: python -X utf8 du-lieu/chat-khi/tach_cau_hoi.py"""
import base64, json, pathlib, re

GOC = pathlib.Path(__file__).resolve().parent
NGUON = GOC.parent.parent / "ngan_hang_869_cau_vat_li_12_full_kem_anh.txt"
BAC = {"Nhận biết": 1, "Thông hiểu": 2, "Vận dụng": 3, "Vận dụng cao": 4}
CHU_DE = {
    "hat": "Phân tử khí và lượng chất", "boyle": "Định luật Boyle (đẳng nhiệt)",
    "pittong": "Áp suất, pit-tông và Pascal", "nhiet": "Đẳng áp và đẳng tích",
    "trangthai": "Phương trình trạng thái và đồ thị", "mol": "Clapeyron, khối lượng riêng, hỗn hợp",
    "tocdo": "Áp suất và động năng phân tử", "noinang": "Nội năng và định luật I",
}
PITTONG = ("Dạng 1.3", "Bài 2.4", "Dạng 2.4", "Bài 2.5", "Dạng 2.5")
MOL = ("Dạng 3.3", "Bài 4.2", "Dạng 4.2", "Bài 4.3", "Dạng 4.3", "Dạng 4.4")
THEO_SO = {"1": "hat", "2": "boyle", "3": "nhiet", "4": "trangthai", "5": "tocdo", "6": "noinang"}

# Mục lục ôn tập: mỗi chủ đề chia thành vài mục nhỏ, gom các "Bài", "Dạng", "Nâng cao" cùng nội dung của ngân hàng gốc.
# Thứ tự ở đây là thứ tự ôn. (chủ đề, tên mục, [đầu mục gốc hoặc nguyên tên gốc])
MUC = [
    ("hat", "Chuyển động Brown", ["Bài 1.1"]), ("hat", "Tính chất của chất khí", ["Bài 1.2"]),
    ("hat", "Thuyết động học phân tử", ["Bài 1.3", "Bài 1", "Dạng 1.2"]), ("hat", "Khí lí tưởng", ["Bài 1.4"]), ("hat", "Lượng chất", ["Dạng 1.1"]),
    ("boyle", "Thông số trạng thái", ["Bài 2.1: Thông số trạng thái"]), ("boyle", "Định luật Boyle và thí nghiệm", ["Bài 2", "Bài 2.2: Định luật Boyle", "Bài 2.6"]),
    ("boyle", "Bài toán đẳng nhiệt", ["Bài 2.1: Quá trình đẳng nhiệt (Nâng cao)", "Dạng 2.1"]), ("boyle", "Đồ thị đẳng nhiệt", ["Bài 2.2: Đồ thị đường đẳng nhiệt (Nâng cao)", "Dạng 2.2"]), ("boyle", "Bài toán bơm khí", ["Bài 2.3", "Dạng 2.3"]),
    ("pittong", "Áp suất chất khí", ["Dạng 1.3"]), ("pittong", "Cân bằng pit-tông", ["Bài 2.4", "Dạng 2.4"]), ("pittong", "Nguyên lí Pascal", ["Bài 2.5", "Dạng 2.5"]),
    ("nhiet", "Quá trình đẳng áp", ["Bài 3.1", "Dạng 3.1"]), ("nhiet", "Quá trình đẳng tích", ["Bài 3.2", "Dạng 3.2"]), ("nhiet", "Nhiều quá trình nối tiếp", ["Bài 3.3"]),
    ("trangthai", "Phương trình trạng thái", ["Bài 4.1", "Dạng 4.1"]), ("trangthai", "Đồ thị trạng thái", ["Bài 4.4", "Dạng 4.5"]),
    ("mol", "Phương trình Clapeyron", ["Bài 4.2", "Dạng 4.2", "Bài 4.3: Vận dụng PT trạng thái"]), ("mol", "Khối lượng riêng của khí", ["Bài 4.3: Phương trình Mendeleev với khối lượng riêng (Nâng cao)", "Dạng 4.3"]), ("mol", "Hỗn hợp khí và định luật Dalton", ["Dạng 3.3", "Dạng 4.4"]),
    ("tocdo", "Áp suất theo mô hình phân tử", ["Bài 5.1"]), ("tocdo", "Động năng và nhiệt độ", ["Bài 5.2"]), ("tocdo", "Bài tập áp suất và động năng", ["Bài 5", "Dạng 5"]),
    ("noinang", "Nội năng khí lí tưởng", ["Bài 6: Nội năng khí lí tưởng"]), ("noinang", "Định luật I", ["Bài 6: Định luật I NĐLH", "Bài 6.1", "Dạng 6.1"]), ("noinang", "Đồ thị nhiệt động lực học", ["Bài 6.2", "Dạng 6.2"]),
]
def muc_luc():
    ds, tra, dem, cd = [], {}, {}, list(CHU_DE)
    for c, ten, goc in MUC:
        dem[c] = dem.get(c, 0) + 1; i = f"{cd.index(c) + 1}.{dem[c]}"; ds.append({"id": i, "cd": c, "ten": ten})
        for g in goc: assert g not in tra, g; tra[g] = i, c
    return ds, tra

def chu_de(t):
    dau = t.split(":")[0]
    if dau in PITTONG: return "pittong"
    if dau in MOL: return "mol"
    return THEO_SO[re.search(r"\d", dau).group()]

def main():
    ra, (ds_muc, tra_muc) = [], muc_luc()
    for q in json.loads(NGUON.read_text(encoding="utf-8-sig"))["questions"]:
        o = {"id": q["id"], "chuDe": chu_de(q["topic"]), "bac": BAC[q["level_gdpt2018"]], "dang": q["type"], "hoi": q["question"]}
        o["muc"], c = tra_muc.get(q["topic"]) or tra_muc[q["topic"].split(":")[0]]; assert c == o["chuDe"], q["topic"]   # thiếu mục thì báo lỗi ngay
        if q["type"] == "mcq":
            o["luaChon"], o["dapAn"] = q["options"], q["answer_index"]
            # câu có lựa chọn kiểu "Tất cả đều đúng" thì không được xáo thứ tự
            if any(re.search(r"^(cả (ba|hai)|tất cả (đều|các ý))", x, re.I) for x in q["options"]): o["giuThuTu"] = True
        elif q["type"] == "tf":
            o["menhDe"] = [{"noiDung": s["text"], "dung": s["answer"]} for s in q["statements"]]
        else:
            o["dapAn"] = q["answer"]
            if q.get("unit"): o["donVi"] = q["unit"]
        if q.get("image"):
            ten = q["id"] + ".webp"
            (GOC / "hinh" / ten).write_bytes(base64.b64decode(q["image"].split(",", 1)[1]))
            o["hinh"] = "hinh/" + ten
        ra.append(o)
    (GOC / "cau-hoi.json").write_text(json.dumps({"banDo": {"id": "chat-khi", "ten": "Chất khí"}, "chuDe": CHU_DE, "mucLuc": ds_muc, "cauHoi": ra}, ensure_ascii=False, indent=1), encoding="utf-8")
    print(len(ra), "câu")

if __name__ == "__main__":
    (GOC / "hinh").mkdir(exist_ok=True)
    main()
