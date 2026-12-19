// Các bài độc lập. Lược đồ, giả định và dữ liệu thử nằm trong từng đề.
const essays=[
['3','10–19','Tổng doanh thu của một nhân viên',
'Cho BanHang(MaNV INT, SoLuong INT, DonGia DECIMAL). Viết thủ tục nhận mã nhân viên, trả về tổng tiền qua tham số OUT. Nếu chưa bán hàng, trả về 0.',
'Nhận diện yêu cầu trả giá trị qua biến của bên gọi. Dùng IN cho mã và OUT cho tổng.|Lọc trước theo mã. Mỗi dòng đóng góp SoLuong × DonGia. Không GROUP BY để phép tổng hợp luôn tạo một dòng.|Đổi SUM rỗng thành 0, gán bằng INTO rồi gọi với biến phiên.',
`DELIMITER $$
CREATE PROCEDURE DoanhThu(IN p_ma INT, OUT p_tong DECIMAL(20,2))
BEGIN
  SELECT COALESCE(SUM(SoLuong * DonGia), 0)
  INTO p_tong FROM BanHang WHERE MaNV = p_ma;
END$$
DELIMITER ;
CALL DoanhThu(10, @t);
SELECT @t;`,
'Nhân viên 10 bán 2 món giá 50 và 1 món giá 80 thì @t = 180. Mã chưa phát sinh doanh số cho 0.'],
['3','23–33, 45','Tính điểm trung bình theo tín chỉ',
'Cho SV(MaSV INT, HoTen, NgaySinh, DTB, XepLoai) và Diem(MaSV, MaMH, STC, Diem). Viết hàm tính ĐTB và thủ tục cập nhật mọi sinh viên. Mỗi môn có một dòng, chỉ tính môn đã có điểm và STC dương.',
'ĐTB của một người là một số nên dùng hàm. Tổng điểm có trọng số chia tổng tín chỉ của đúng các môn được tính.|Dùng NULLIF để không chia cho 0. Giữ NULL nếu chưa có môn hợp lệ.|UPDATE toàn bảng bằng hàm, không cần cursor. Dùng CALL để chạy thủ tục.',
`DELIMITER $$
CREATE FUNCTION DiemTB(p_ma INT) RETURNS DECIMAL(4,2)
READS SQL DATA
BEGIN
  DECLARE v DECIMAL(4,2);
  SELECT SUM(d.Diem * d.STC) / NULLIF(SUM(d.STC), 0)
  INTO v FROM Diem d
  WHERE d.MaSV = p_ma AND d.Diem IS NOT NULL AND d.STC > 0;
  RETURN v;
END$$
CREATE PROCEDURE CapNhatDTB()
BEGIN
  UPDATE SV SET DTB = DiemTB(MaSV);
END$$
DELIMITER ;
CALL CapNhatDTB();
SELECT MaSV, DTB FROM SV;`,
'Điểm 8 (3 tín chỉ), 5 (1 tín chỉ) và một môn chưa có điểm cho 7,25. AVG(Diem) chỉ cho 6,5 vì bỏ qua trọng số.'],
['3','34–39, 46–59','Duyệt sinh viên và xếp loại',
'Cho SV(MaSV INT khóa chính, DTB, XepLoai VARCHAR(20)). Dùng cursor để cập nhật xếp loại từng sinh viên. ĐTB từ 8 là Giỏi, từ 6,5 là Khá, từ 5 là Trung bình, dưới 5 là Yếu. Điểm NULL ghi Chưa xét.',
'Đề yêu cầu duyệt từng dòng nên khai báo cursor lấy cả mã và điểm. Đặt handler NOT FOUND sau cursor.|Sau FETCH, thoát ngay nếu hết dữ liệu. Kiểm tra NULL trước các ngưỡng giảm dần.|Cập nhật theo khóa chính, đóng cursor. Nếu đề không yêu cầu cursor, một UPDATE với CASE cũng đủ.',
`DELIMITER $$
CREATE PROCEDURE XepLoaiSV()
BEGIN
  DECLARE het BOOL DEFAULT FALSE;
  DECLARE ma INT;
  DECLARE d DECIMAL(4,2);
  DECLARE c CURSOR FOR SELECT MaSV, DTB FROM SV;
  DECLARE CONTINUE HANDLER FOR NOT FOUND SET het = TRUE;
  OPEN c;
  doc: LOOP
    FETCH c INTO ma, d;
    IF het THEN LEAVE doc; END IF;
    UPDATE SV SET XepLoai = CASE
      WHEN d IS NULL THEN 'Chưa xét'
      WHEN d >= 8 THEN 'Giỏi'
      WHEN d >= 6.5 THEN 'Khá'
      WHEN d >= 5 THEN 'Trung bình'
      ELSE 'Yếu' END
    WHERE MaSV = ma;
  END LOOP;
  CLOSE c;
END$$
DELIMITER ;
CALL XepLoaiSV();`,
'Thử lần lượt NULL, 4,99, 5, 6,5 và 8. Bảng rỗng phải thoát ở lần FETCH đầu tiên.'],
['3','60–74, 87','Tự tính thành tiền khi thêm và sửa',
'Bảng BanHang(MaDong, SoLuong, DonGia, ThanhTien) cần tự tính ThanhTien mỗi khi thêm hoặc sửa dòng. Giả sử số lượng và đơn giá đều không NULL.',
'Thao tác do thay đổi dữ liệu kích hoạt nên dùng trigger. Cần sửa dòng trước khi lưu nên chọn BEFORE.|Dùng NEW cho giá trị sau chỉnh sửa. Tạo riêng một trigger cho INSERT và một cho UPDATE.',
`CREATE TRIGGER bh_them BEFORE INSERT ON BanHang
FOR EACH ROW SET NEW.ThanhTien = NEW.SoLuong * NEW.DonGia;

CREATE TRIGGER bh_sua BEFORE UPDATE ON BanHang
FOR EACH ROW SET NEW.ThanhTien = NEW.SoLuong * NEW.DonGia;

SHOW TRIGGERS;`,
'Thêm 3 món giá 20 cho 60. Đổi số lượng thành 4 phải cho 80. Dòng đã có từ trước khi tạo trigger không được tự tính lại.'],
['3','42–45, 85','Tìm mặt hàng bán chạy và khách mua nhiều nhất',
'Thiết kế dữ liệu bán hàng và viết hai hàm trả về tên mặt hàng bán nhiều nhất theo số lượng và tên khách chi nhiều nhất trong khoảng hai ngày, tính cả ngày cuối. Đồng hạng lấy mã nhỏ nhất.',
'Tách hai danh mục và lưu giá bán thực tế trên dòng bán. Giữ mã để phân biệt các tên trùng.|Lọc theo khoảng nửa mở để lấy cả ngày cuối. Nhóm theo mã và tên, dùng SUM khác nhau cho mỗi chỉ tiêu.|Sắp giảm dần theo tổng và tăng dần theo mã. Truy vấn con vô hướng có LIMIT 1 trả NULL khi không có kết quả.',
`CREATE TABLE HangHoa(MaHH INT PRIMARY KEY, TenHH VARCHAR(100));
CREATE TABLE KhachHang(MaKH INT PRIMARY KEY, TenKH VARCHAR(100));
CREATE TABLE BanHang(
  MaDong INT AUTO_INCREMENT PRIMARY KEY,
  MaHH INT NOT NULL, MaKH INT NOT NULL, NgayBan DATETIME NOT NULL,
  SoLuong INT NOT NULL, DonGia DECIMAL(12,2) NOT NULL,
  ThanhTien DECIMAL(20,2),
  FOREIGN KEY (MaHH) REFERENCES HangHoa(MaHH),
  FOREIGN KEY (MaKH) REFERENCES KhachHang(MaKH)
);
DELIMITER $$
CREATE FUNCTION HangBanChay(d1 DATE, d2 DATE)
RETURNS VARCHAR(100) READS SQL DATA
BEGIN
  RETURN (SELECT h.TenHH
    FROM BanHang b JOIN HangHoa h ON h.MaHH = b.MaHH
    WHERE b.NgayBan >= d1 AND b.NgayBan < d2 + INTERVAL 1 DAY
    GROUP BY h.MaHH, h.TenHH
    ORDER BY SUM(b.SoLuong) DESC, h.MaHH LIMIT 1);
END$$
CREATE FUNCTION KhachMuaNhieu(d1 DATE, d2 DATE)
RETURNS VARCHAR(100) READS SQL DATA
BEGIN
  RETURN (SELECT k.TenKH
    FROM BanHang b JOIN KhachHang k ON k.MaKH = b.MaKH
    WHERE b.NgayBan >= d1 AND b.NgayBan < d2 + INTERVAL 1 DAY
    GROUP BY k.MaKH, k.TenKH
    ORDER BY SUM(b.SoLuong * b.DonGia) DESC, k.MaKH LIMIT 1);
END$$
DELIMITER ;
SELECT HangBanChay('2026-01-01','2026-01-31'),
       KhachMuaNhieu('2026-01-01','2026-01-31');`,
'An mua 10 bút giá 5, Bình mua 2 sách giá 50. Bút bán chạy nhất nhưng Bình chi nhiều nhất. MAX(SoLuong) sẽ sai khi một mặt hàng bán qua nhiều dòng.'],
['3','75–86','Cập nhật thành tiền và chốt lúc 23 giờ 59',
'Dùng BanHang của bài bán hàng. Viết thủ tục tính lại thành tiền từng dòng, lưu tổng vào ThongKe(Ngay DATE khóa chính, Tong DECIMAL) và lập lịch hằng ngày lúc 23 giờ 59 theo giờ máy chủ.',
'Gói hai lệnh trong thủ tục nhận ngày. Lọc theo khoảng ngày, dùng tổng có COALESCE và khóa ngày để có thể chạy lại.|Tìm mốc 23 giờ 59 sắp tới rồi dùng EVERY 1 DAY. Kiểm tra bộ lập lịch.|Bản chốt lúc 23 giờ 59 có thể thiếu giao dịch cuối phút. Nếu có bán muộn, chạy lại cho ngày cũ sau nửa đêm.',
`DELIMITER $$
CREATE PROCEDURE ChotNgay(IN p_ngay DATE)
BEGIN
  DECLARE v_tong DECIMAL(20,2);
  UPDATE BanHang SET ThanhTien = SoLuong * DonGia
  WHERE NgayBan >= p_ngay AND NgayBan < p_ngay + INTERVAL 1 DAY;
  SELECT COALESCE(SUM(ThanhTien),0) INTO v_tong FROM BanHang
  WHERE NgayBan >= p_ngay AND NgayBan < p_ngay + INTERVAL 1 DAY;
  INSERT INTO ThongKe(Ngay, Tong) VALUES (p_ngay, v_tong)
  ON DUPLICATE KEY UPDATE Tong = v_tong;
END$$
DELIMITER ;
CREATE EVENT chot_hang_ngay ON SCHEDULE EVERY 1 DAY
STARTS TIMESTAMP(CURRENT_DATE, '23:59:00')
       + INTERVAL (CURRENT_TIME >= '23:59:00') DAY
DO CALL ChotNgay(CURRENT_DATE);
SHOW VARIABLES LIKE 'event_scheduler';`,
'Chạy CALL ChotNgay cùng ngày hai lần trên dữ liệu không đổi. Phải có đúng một dòng tổng với số tiền giữ nguyên. Thử thêm một ngày không bán hàng, tổng tiền phải bằng 0.'],
['4','2–8, 32–36','Chuyển tiền an toàn giữa hai tài khoản',
'Cho TaiKhoan(Ma INT khóa chính, SoDu DECIMAL(18,2) NOT NULL) dùng InnoDB. Chuyển một khoản dương giữa hai mã khác nhau. Nếu thiếu tiền, thiếu tài khoản hoặc lỗi SQL, phải giữ nguyên cả hai số dư.',
'Đặt hai UPDATE trong cùng giao dịch. Dùng EXIT HANDLER để hoàn tác và chuyển lỗi cho bên gọi.|Trừ bằng biểu thức trên số dư hiện tại kèm điều kiện đủ tiền. Kiểm tra số dòng vừa đổi sau từng lệnh.|Phát SIGNAL khi không đổi đúng một dòng. Chỉ COMMIT sau khi cộng tiền thành công.',
`DELIMITER $$
CREATE PROCEDURE ChuyenTien(IN a INT, IN b INT, IN x DECIMAL(18,2))
BEGIN
  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ROLLBACK;
    RESIGNAL;
  END;
  START TRANSACTION;
  IF a IS NULL OR b IS NULL OR a = b OR x IS NULL OR x <= 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Du lieu sai';
  END IF;
  UPDATE TaiKhoan SET SoDu = SoDu - x WHERE Ma = a AND SoDu >= x;
  IF ROW_COUNT() <> 1 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Kiem tra nguon';
  END IF;
  UPDATE TaiKhoan SET SoDu = SoDu + x WHERE Ma = b;
  IF ROW_COUNT() <> 1 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Khong co dich';
  END IF;
  COMMIT;
END$$
DELIMITER ;
CALL ChuyenTien(1, 2, 100);`,
'Ban đầu 500 và 300, chuyển 100 cho 400 và 400. Thử mã đích không tồn tại, số dư nguồn phải giữ nguyên. Gọi thủ tục độc lập vì nó tự quản lý giao dịch.'],
['4','21, 33–36, 46','Chốt tiền điện lũy tiến theo năm',
'SD_Dien(MaKH, Thang DATE, SoDienThang, ThanhTien) có một dòng mỗi khách mỗi tháng, số điện không âm. Tính tiền tháng theo ba bậc 50 số đầu giá 1.500, 50 số tiếp giá 1.800, còn lại giá 2.000. Ghi vào TongSD, xóa chi tiết đã chốt và lập lịch 0 giờ ngày 1/1 hằng năm.',
'Bổ sung Nam vào TongSD(MaKH, Nam, TongSoDienNam, ThanhTien), khóa chính (MaKH, Nam), để lưu nhiều năm. Hai bảng dùng InnoDB. Chốt khi đã ngừng ghi kỳ cũ.|Tính tiền từng tháng rồi cộng theo khách. Cùng một khoảng thời gian phải được dùng cho cả INSERT và DELETE. Trùng khóa hoặc lỗi sẽ hủy giao dịch.|Sự kiện chạy đầu năm mới nên xử lý năm trước. STARTS tính ngày đầu năm kế tiếp.',
`DELIMITER $$
CREATE PROCEDURE ChotDien(IN p_nam INT)
BEGIN
  DECLARE d DATE;
  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN ROLLBACK; RESIGNAL; END;
  SET d = MAKEDATE(p_nam, 1);
  START TRANSACTION;
  INSERT INTO TongSD(MaKH, Nam, TongSoDienNam, ThanhTien)
  SELECT MaKH, p_nam, SUM(SoDienThang),
    SUM(LEAST(SoDienThang, 50) * 1500
      + LEAST(GREATEST(SoDienThang - 50, 0), 50) * 1800
      + GREATEST(SoDienThang - 100, 0) * 2000)
  FROM SD_Dien
  WHERE Thang >= d AND Thang < d + INTERVAL 1 YEAR
  GROUP BY MaKH;
  DELETE FROM SD_Dien
  WHERE Thang >= d AND Thang < d + INTERVAL 1 YEAR;
  COMMIT;
END$$
DELIMITER ;
CREATE EVENT chot_dien_nam ON SCHEDULE EVERY 1 YEAR
STARTS MAKEDATE(YEAR(CURRENT_DATE) + 1, 1)
DO CALL ChotDien(YEAR(CURRENT_DATE) - 1);`,
'Hai tháng đều dùng 60 số cho 2 × 93.000 = 186.000 đồng. Gộp 120 số rồi mới tính sẽ thành 205.000 đồng. Kiểm tra dòng tháng 1 năm mới vẫn còn. Chỉ thử phần xóa trên dữ liệu mẫu.'],
['4','22, 32–36','Thống kê bán hàng vào đầu tháng',
'Cho Ban_hang(MaNV, NgayBan, MaHH, SoLuong, DonGia). Tổng hợp doanh thu theo nhân viên vào NV_BH và số lượng theo hàng vào HH_Ban. Tự chạy 0 giờ ngày đầu tháng. Hiểu lịch theo yêu cầu “hàng tháng” ở slide 22.',
'Dùng Thang là ngày đầu tháng với khóa (Thang, MaNV) và (Thang, MaHH). Mẫu bổ sung Thang cho HH_Ban để giữ số từng kỳ. Có thể cộng các kỳ để lấy lũy kế.|Hai yêu cầu có độ chi tiết khác nhau nên dùng hai GROUP BY riêng. Thay số liệu kỳ cũ trong giao dịch InnoDB để chạy lại an toàn khi kỳ đã khóa sổ.|Đặt mốc chạy đầu tháng sau. Từ ngày chạy tính về đầu tháng trước, kể cả khi chuyển năm.',
`DELIMITER $$
CREATE PROCEDURE ChotThang(IN d DATE)
BEGIN
  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN ROLLBACK; RESIGNAL; END;
  START TRANSACTION;
  DELETE FROM NV_BH WHERE Thang = d;
  DELETE FROM HH_Ban WHERE Thang = d;
  INSERT INTO NV_BH(Thang, MaNV, TongTien)
  SELECT d, MaNV, SUM(SoLuong * DonGia) FROM Ban_hang
  WHERE NgayBan >= d AND NgayBan < d + INTERVAL 1 MONTH
  GROUP BY MaNV;
  INSERT INTO HH_Ban(Thang, MaHH, TongSoLuong)
  SELECT d, MaHH, SUM(SoLuong) FROM Ban_hang
  WHERE NgayBan >= d AND NgayBan < d + INTERVAL 1 MONTH
  GROUP BY MaHH;
  COMMIT;
END$$
DELIMITER ;
CREATE EVENT chot_ban_hang ON SCHEDULE EVERY 1 MONTH
STARTS LAST_DAY(CURRENT_DATE) + INTERVAL 1 DAY
DO CALL ChotThang(LAST_DAY(CURRENT_DATE - INTERVAL 2 MONTH)
                 + INTERVAL 1 DAY);
SELECT MaHH, SUM(TongSoLuong) AS LuyKe FROM HH_Ban GROUP BY MaHH;`,
'Ngày chạy 01/01/2027 phải chốt tháng 12/2026. Nếu một nhân viên bán 2 bút giá 5 và 1 sách giá 20, doanh thu là 30 và bảng hàng có hai nhóm riêng.'],
['4','13–15, 23–31','Phân tích lịch mất cập nhật',
'Ba tài khoản A, B, C có 500 mỗi tài khoản. T1 chuyển 100 từ A sang B, T2 chuyển 100 từ A sang C. Cả hai đọc A trước khi một bên ghi. Xét lịch r1(A) r2(A) w1(A) w2(A) r1(B) w1(B) r2(C) w2(C). Giải thích sai lệch và sửa bằng SQL.',
'Cả hai tính 500 − 100 rồi ghi 400. B và C đều thành 600 nên tổng tăng sai lên 1.600.|r1(A) trước w2(A) tạo cạnh T1 → T2. r2(A) trước w1(A) tạo cạnh ngược lại. Có chu trình nên lịch không khả tuần tự xung đột.|Dùng thủ tục ChuyenTien ở bài trước. UPDATE trừ trên giá trị hiện tại trong InnoDB khóa dòng khi ghi. Hai phiên phải lần lượt cập nhật A.',
`-- Quy ước A = 1, B = 2, C = 3
-- Phiên 1
CALL ChuyenTien(1, 2, 100);
-- Phiên 2
CALL ChuyenTien(1, 3, 100);

-- Sau khi cả hai đã hoàn tất
SELECT Ma, SoDu FROM TaiKhoan WHERE Ma IN (1,2,3) ORDER BY Ma;`,
'Khi cả hai lần chuyển thành công, kết quả đúng là 300, 600, 600. Tổng phải giữ nguyên 1.500.'],
['8','12–21','Từ tích Đề-các đến phép nối',
'Cho R(A,B,C), S(C,D). Lấy B và D khi R.A bằng a và hai giá trị C bằng nhau. Viết cây ban đầu, biến đổi và viết lại SQL.',
'Từ hai bảng trong FROM, lập tích, lọc đồng thời hai điều kiện rồi chiếu B và D.|Đẩy điều kiện A xuống R và thay tích kèm điều kiện C bằng nối trong.|Giữ C ở cả hai nhánh. Dùng bí danh để tránh nhập nhằng.',
`SELECT r.B, s.D
FROM R r INNER JOIN S s ON r.C = s.C
WHERE r.A = 'a';`,
'Nếu hai dòng của S khớp một dòng R thì SQL cho hai dòng. Không tự thêm DISTINCT khi đề không yêu cầu.',
`π[B,D]                          π[B,D]
└─ σ[A='a' ∧ R.C=S.C]           └─ ⋈[R.C=S.C]
   └─ ×                            ├─ π[B,C]
      ├─ R                         │  └─ σ[A='a'] R
      └─ S                         └─ π[C,D] S`],
['8','22','Lọc hàng theo nhà cung cấp X1',
'Cho HangHoa(MaHH, TenHH, DonGia, MaNCC) và BanHang(MaNV, MaHH, MaDP, SoLuong). Viết truy vấn lấy mã, tên và số lượng từng dòng bán của hàng thuộc nhà cung cấp X1. Biểu diễn cây trước và sau tối ưu.',
'Chỉ HangHoa chứa MaNCC. Đẩy lọc X1 xuống nhánh H trước khi nối.|Giữ MaHH ở cả hai bảng, lấy thêm TenHH từ H và SoLuong từ B.|Ghép theo mã hàng. Đề cần từng dòng, chưa yêu cầu tính tổng.',
`SELECT h.MaHH, h.TenHH, b.SoLuong
FROM HangHoa h JOIN BanHang b ON b.MaHH = h.MaHH
WHERE h.MaNCC = 'X1';`,
'Mặt hàng X1 bán hai lần với lượng 2 và 3 phải cho hai dòng. Hàng X1 chưa bán không xuất hiện trong INNER JOIN.',
`π[H.MaHH,TenHH,SoLuong]          π[H.MaHH,TenHH,SoLuong]
└─ σ[MaNCC='X1' ∧ H.MaHH=B.MaHH] └─ ⋈[H.MaHH=B.MaHH]
   └─ ×                             ├─ π[MaHH,TenHH]
      ├─ H                          │  └─ σ[MaNCC='X1'] H
      └─ B                          └─ π[MaHH,SoLuong] B`],
['8','22–27','Tối ưu truy vấn nối ba bảng',
'Cho HangHoa H(MaHH, TenHH), BanHang B(MaNV, MaHH, MaDP, SoLuong), NhanVien N(MaNV, MaNhom). Lấy mã nhân viên, mã hàng, tên hàng và số lượng bán tại T1 của nhân viên nhóm N1. Vẽ cây, viết SQL và nêu cách xem kế hoạch.',
'MaDP thuộc B, MaNhom thuộc N. Tách hai vị từ này và lọc trên từng nhánh.|Nối B với N theo MaNV rồi nối H theo MaHH. Đây là một phương án logic hợp lệ. Chi phí thực còn phụ thuộc số dòng sau lọc và chỉ mục.|Giữ các khóa đến khi nối xong. Thêm EXPLAIN trước SELECT để đối chiếu thứ tự truy cập, key và rows.',
`SELECT b.MaNV, h.MaHH, h.TenHH, b.SoLuong
FROM BanHang b
JOIN NhanVien n ON n.MaNV = b.MaNV
JOIN HangHoa h ON h.MaHH = b.MaHH
WHERE b.MaDP = 'T1' AND n.MaNhom = 'N1';`,
'Thử một dòng đúng cả hai điều kiện, một dòng đúng T1 nhưng sai nhóm và một dòng đúng N1 nhưng sai địa phương. Chỉ dòng đầu được giữ.',
`L = B.MaNV, H.MaHH, TenHH, SoLuong
p = B.MaDP='T1' ∧ N.MaNhom='N1'
q = B.MaNV=N.MaNV ∧ B.MaHH=H.MaHH

π[L]                       π[L]
└─ σ[p ∧ q]                └─ ⋈[B.MaHH=H.MaHH]
   └─ ×                       ├─ ⋈[B.MaNV=N.MaNV]
      ├─ ×                    │  ├─ π[MaNV,MaHH,SoLuong]
      │  ├─ B                 │  │  └─ σ[MaDP='T1'] B
      │  └─ N                 │  └─ π[MaNV] σ[MaNhom='N1'] N
      └─ H                    └─ π[MaHH,TenHH] H`]
]
