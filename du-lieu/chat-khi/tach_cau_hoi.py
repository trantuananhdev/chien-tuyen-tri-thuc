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

def chu_de(t):
    dau = t.split(":")[0]
    if dau in PITTONG: return "pittong"
    if dau in MOL: return "mol"
    return THEO_SO[re.search(r"\d", dau).group()]

def main():
    ra = []
    for q in json.loads(NGUON.read_text(encoding="utf-8-sig"))["questions"]:
        o = {"id": q["id"], "chuDe": chu_de(q["topic"]), "bac": BAC[q["level_gdpt2018"]], "dang": q["type"], "hoi": q["question"]}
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
    (GOC / "cau-hoi.json").write_text(json.dumps({"banDo": {"id": "chat-khi", "ten": "Chất khí"}, "chuDe": CHU_DE, "cauHoi": ra}, ensure_ascii=False, indent=1), encoding="utf-8")
    print(len(ra), "câu")

if __name__ == "__main__":
    (GOC / "hinh").mkdir(exist_ok=True)
    main()
