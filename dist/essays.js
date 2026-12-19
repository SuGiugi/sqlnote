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

// Chỉ nối thêm bài để giữ nguyên khóa lưu bản nháp và dấu trang.
const firstNewEssay = essays.length
essays.push(
['3','17–21, 42','Chuẩn hóa khoảng ngày và đếm đơn',
'Cho DonHang(MaDon INT khóa chính, NgayLap DATETIME). Viết thủ tục nhận hai ngày theo thứ tự bất kỳ, trả lại hai mốc theo thứ tự tăng dần và số đơn trong khoảng, tính cả ngày cuối. Nếu thiếu một mốc, báo lỗi.',
'Hai ngày vừa nhận vào vừa được chỉnh lại nên dùng INOUT. Số đơn chỉ cần trả ra nên dùng OUT.|Dùng biến tạm để không mất mốc đầu khi đổi chỗ. Trước khi so sánh phải kiểm tra cả hai mốc khác NULL.|Lọc từ đầu ngày nhỏ hơn đến trước ngày kế tiếp của mốc lớn hơn. COUNT(*) vẫn trả về 0 khi không có đơn.',
`DELIMITER $$
CREATE PROCEDURE DemDon(INOUT d1 DATE, INOUT d2 DATE, OUT so_don BIGINT)
BEGIN
  DECLARE tmp DATE;
  IF d1 IS NULL OR d2 IS NULL THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Thieu ngay';
  END IF;
  IF d1 > d2 THEN
    SET tmp = d1;
    SET d1 = d2;
    SET d2 = tmp;
  END IF;
  SELECT COUNT(*) INTO so_don FROM DonHang
  WHERE NgayLap >= d1 AND NgayLap < d2 + INTERVAL 1 DAY;
END$$
DELIMITER ;
SET @tu = '2026-03-31', @den = '2026-03-01';
CALL DemDon(@tu, @den, @n);
SELECT @tu, @den, @n;`,
'Thử ba đơn lập lúc 00 giờ ngày 1/3, 23 giờ 59 ngày 31/3 và 00 giờ ngày 1/4. Sau lời gọi, hai mốc lần lượt là 1/3 và 31/3, số đơn bằng 2.'],
['3','22, 34–35','Viết hoa đầu từ bằng vòng lặp',
'Viết thủ tục INOUT chuẩn hóa chuỗi tên dài tối đa 255 ký tự. Bỏ khoảng trắng đầu cuối, giữ khoảng trắng bên trong, viết hoa chữ đầu mỗi từ sau khoảng trắng hoặc dấu gạch nối và viết thường các chữ còn lại. Giữ nguyên NULL.',
'Chuyển chuỗi về chữ thường và TRIM một lần. Duyệt theo CHAR_LENGTH vì tên tiếng Việt có thể chứa ký tự nhiều byte.|Dùng cờ đầu từ, khởi tạo đúng. Sau mỗi ký tự, chỉ bật lại cờ nếu đó là khoảng trắng hoặc dấu gạch nối.|Ghép vào biến kết quả rồi gán lại tham số. Dùng VARCHAR(1) để giữ chính xác một dấu cách.',
`DELIMITER $$
CREATE PROCEDURE ChuanHoaTen(INOUT p_ten VARCHAR(255))
BEGIN
  DECLARE i INT DEFAULT 1;
  DECLARE ky_tu VARCHAR(1);
  DECLARE dau_tu BOOL DEFAULT TRUE;
  DECLARE kq VARCHAR(255) DEFAULT '';
  IF p_ten IS NOT NULL THEN
    SET p_ten = LOWER(TRIM(p_ten));
    WHILE i <= CHAR_LENGTH(p_ten) DO
      SET ky_tu = SUBSTRING(p_ten, i, 1);
      SET kq = CONCAT(kq, IF(dau_tu, UPPER(ky_tu), ky_tu));
      SET dau_tu = ky_tu IN (' ', '-');
      SET i = i + 1;
    END WHILE;
    SET p_ten = kq;
  END IF;
END$$
DELIMITER ;
SET @ten = '  nGUYỄN  THỊ mai-aNH  ';
CALL ChuanHoaTen(@ten);
SELECT @ten;`,
'Kết quả là “Nguyễn  Thị Mai-Anh” với hai dấu cách giữa Nguyễn và Thị. Thử thêm chuỗi rỗng và NULL. Dùng LENGTH theo byte có thể khiến vòng lặp chạy thừa.'],
['3','26–32, 50–55','Xếp hạng khách và tính thời gian giao hàng',
'Cho Khach(MaKH INT khóa chính, HanMuc DECIMAL, QuocGia VARCHAR). Trả về hạng PLATINUM nếu hạn mức trên 50.000, GOLD nếu từ 10.000 đến 50.000, còn lại SILVER. Hạn mức NULL ghi CHUA_XET. Giao tại USA mất 2 ngày, Canada 3 ngày, nơi khác 5 ngày. Mã không tồn tại trả KHONG_CO và NULL.',
'Tra theo khóa chính để SELECT INTO trả tối đa một dòng. Dùng NOT FOUND để phân biệt thiếu khách với khách có hạn mức NULL.|Dùng IF theo ngưỡng giảm dần. Mốc 50.000 còn thuộc GOLD, trong khi 10.000 đã thuộc GOLD.|Dùng CASE đơn cho quốc gia. Không tính ngày vận chuyển nếu không tìm thấy khách.',
`DELIMITER $$
CREATE PROCEDURE TraKhach(IN p_ma INT, OUT hang VARCHAR(12), OUT ngay INT)
BEGIN
  DECLARE hm DECIMAL(15,2);
  DECLARE qg VARCHAR(100);
  DECLARE tim_thay BOOL DEFAULT TRUE;
  DECLARE CONTINUE HANDLER FOR NOT FOUND SET tim_thay = FALSE;
  SELECT HanMuc, QuocGia INTO hm, qg FROM Khach WHERE MaKH = p_ma;
  IF NOT tim_thay THEN
    SET hang = 'KHONG_CO', ngay = NULL;
  ELSE
    IF hm IS NULL THEN SET hang = 'CHUA_XET';
    ELSEIF hm > 50000 THEN SET hang = 'PLATINUM';
    ELSEIF hm >= 10000 THEN SET hang = 'GOLD';
    ELSE SET hang = 'SILVER';
    END IF;
    CASE qg
      WHEN 'USA' THEN SET ngay = 2;
      WHEN 'Canada' THEN SET ngay = 3;
      ELSE SET ngay = 5;
    END CASE;
  END IF;
END$$
DELIMITER ;
CALL TraKhach(7, @hang, @ngay);
SELECT @hang, @ngay;`,
'Khách 7 có hạn mức 50.000 tại Canada phải nhận GOLD và 3. Khách có hạn mức NULL ở USA nhận CHUA_XET và 2. Mã thiếu trả KHONG_CO và NULL.'],
['3','53–59','Đăng ký học và bắt lỗi trùng khóa',
'Bảng DangKy(MaSV INT, MaMH INT) chỉ có khóa chính ghép (MaSV, MaMH). Viết thủ tục đăng ký một môn, trả DA_THEM nếu thành công và DA_DANG_KY nếu cặp này đã tồn tại. Các lỗi khác phải được chuyển đến người gọi.',
'Để khóa chính quyết định tính duy nhất. Nếu hai phiên cùng đăng ký, chỉ kiểm tra tồn tại trước khi chèn sẽ không đủ.|Giới hạn handler trong khối chứa INSERT và chỉ bắt mã trùng khóa 1062. Dùng EXIT để bỏ qua lệnh đặt trạng thái thành công nếu lỗi xảy ra.|Gọi hai lần với cùng cặp mã, kiểm tra cả trạng thái lẫn số dòng trong bảng.',
`DELIMITER $$
CREATE PROCEDURE GhiDanh(IN p_sv INT, IN p_mh INT, OUT kq VARCHAR(20))
BEGIN
  DECLARE EXIT HANDLER FOR 1062 SET kq = 'DA_DANG_KY';
  INSERT INTO DangKy(MaSV, MaMH) VALUES (p_sv, p_mh);
  SET kq = 'DA_THEM';
END$$
DELIMITER ;
CALL GhiDanh(15, 3, @kq);
SELECT @kq;
CALL GhiDanh(15, 3, @kq);
SELECT @kq;
SELECT COUNT(*) FROM DangKy WHERE MaSV = 15 AND MaMH = 3;`,
'Với bảng rỗng, hai lần gọi cho DA_THEM rồi DA_DANG_KY, số dòng là 1. Nếu thay EXIT bằng CONTINUE mà vẫn giữ SET cuối, trạng thái lỗi sẽ bị ghi đè.'],
['3','63–74','Lưu lịch sử khi đơn giá thay đổi',
'Cho SanPham(MaSP INT khóa chính cố định, TenSP, Gia DECIMAL cho phép NULL) và LichSuGia(MaSP, GiaCu, GiaMoi, LucDoi). Viết trigger ghi đúng một dòng cho mỗi sản phẩm đổi giá, kể cả chuyển từ NULL sang giá cụ thể hoặc ngược lại. Sửa riêng tên không được ghi lịch sử.',
'Cần ghi sau khi cập nhật nên chọn AFTER UPDATE FOR EACH ROW. Dùng OLD và NEW để lấy hai phiên bản.|Phép so sánh <> cho UNKNOWN khi có NULL. Dùng toán tử bằng an toàn với NULL là <=> rồi phủ định để phát hiện thay đổi.|Thử cập nhật nhiều sản phẩm trong một câu. Mỗi dòng có giá thực sự thay đổi mới sinh nhật ký.',
`DELIMITER $$
CREATE TRIGGER TheoDoiGia AFTER UPDATE ON SanPham
FOR EACH ROW
BEGIN
  IF NOT (OLD.Gia <=> NEW.Gia) THEN
    INSERT INTO LichSuGia(MaSP, GiaCu, GiaMoi, LucDoi)
    VALUES (NEW.MaSP, OLD.Gia, NEW.Gia, CURRENT_TIMESTAMP);
  END IF;
END$$
DELIMITER ;
UPDATE SanPham SET Gia = 120 WHERE MaSP IN (1, 2, 3);
SELECT MaSP, GiaCu, GiaMoi FROM LichSuGia ORDER BY MaSP;`,
'Với ba giá ban đầu 100, NULL và 120, bảng lịch sử rỗng sẽ nhận đúng hai dòng cho mã 1 và 2. Chạy lại cùng lệnh không được tạo thêm dòng.'],
['4','3–8, 32–36','Đặt hàng và trừ tồn kho đồng thời',
'Cho các bảng InnoDB Kho(MaHH INT khóa chính, Ton INT), Don(MaDon INT tự tăng khóa chính, MaKH INT) và ChiTiet(MaDon, MaHH, SoLuong). Viết thủ tục đặt một mặt hàng. Nếu số lượng không dương, hàng không tồn tại, không đủ tồn hoặc tạo chi tiết lỗi, không được để lại đơn dở dang.',
'Thủ tục tự quản lý một giao dịch độc lập. Khai báo EXIT HANDLER để ROLLBACK và báo lại ngoại lệ.|Trừ bằng một UPDATE có điều kiện Ton >= p_sl. Đọc ngay ROW_COUNT() để phát hiện thất bại kể cả khi không có lỗi SQL.|Tạo đơn sau khi giữ được hàng. Lấy LAST_INSERT_ID() của kết nối hiện tại, thêm chi tiết rồi mới COMMIT.',
`DELIMITER $$
CREATE PROCEDURE DatMotHang(IN p_kh INT, IN p_hh INT, IN p_sl INT)
BEGIN
  DECLARE v_don INT;
  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN ROLLBACK; RESIGNAL; END;
  START TRANSACTION;
  IF p_sl IS NULL OR p_sl <= 0 OR p_kh IS NULL THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Thong tin khong hop le';
  END IF;
  UPDATE Kho SET Ton = Ton - p_sl WHERE MaHH = p_hh AND Ton >= p_sl;
  IF ROW_COUNT() <> 1 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Khong du hang';
  END IF;
  INSERT INTO Don(MaKH) VALUES (p_kh);
  SET v_don = LAST_INSERT_ID();
  INSERT INTO ChiTiet(MaDon, MaHH, SoLuong) VALUES (v_don, p_hh, p_sl);
  COMMIT;
  SELECT v_don AS MaDon;
END$$
DELIMITER ;
CALL DatMotHang(5, 10, 3);`,
'Kho có 5 sản phẩm mã 10. Hai yêu cầu cùng mua 3 chỉ được phép có một yêu cầu thành công. Tồn còn 2 và chỉ có một đơn. MAX(MaDon) không xác định chắc chắn đơn của phiên đang gọi.'],
['4','23–31','Tìm lịch tuần tự tương đương của ba giao dịch',
'Cho Bien(SoHieu CHAR(1) khóa chính, GiaTri INT) ban đầu A = 10, B = 5. Lịch r1(A) w1(A) r3(B) w3(B) r2(A) w2(A) r2(B) w2(B). T1 cộng 2 vào A, T3 nhân đôi B, T2 trừ 1 ở cả A và B. Xác định mọi thứ tự tuần tự tương đương theo xung đột và viết SQL mô phỏng một thứ tự.',
'Trên A, ghi của T1 đứng trước đọc và ghi của T2, tạo cạnh T1 → T2. Trên B, tương tự có T3 → T2.|Không có cạnh giữa T1 và T3 vì hai giao dịch tác động hai dòng khác nhau. T2 phải đứng cuối nên có hai thứ tự là T1, T3, T2 hoặc T3, T1, T2.|Chọn thứ tự thứ hai để viết SQL. Giữ hai cập nhật của T2 trong cùng một giao dịch. Giả sử cả hai dòng tồn tại và mọi câu lệnh thành công.',
`-- T3
START TRANSACTION;
UPDATE Bien SET GiaTri = GiaTri * 2 WHERE SoHieu = 'B';
COMMIT;
-- T1
START TRANSACTION;
UPDATE Bien SET GiaTri = GiaTri + 2 WHERE SoHieu = 'A';
COMMIT;
-- T2
START TRANSACTION;
UPDATE Bien SET GiaTri = GiaTri - 1 WHERE SoHieu = 'A';
UPDATE Bien SET GiaTri = GiaTri - 1 WHERE SoHieu = 'B';
COMMIT;
SELECT * FROM Bien ORDER BY SoHieu;`,
'A = 10 + 2 − 1 = 11 và B = 5 × 2 − 1 = 9. Chỉ thử một bộ số không đủ chứng minh khả tuần tự. Kết luận dựa vào đồ thị ưu tiên.'],
['4','32–39','Hoàn tác riêng phần quà tặng bằng SAVEPOINT',
'Trong bảng InnoDB KhoQua(Ma INT khóa chính, Ton INT NOT NULL), mã 1 là hàng chính, mã 2 và 3 là một cặp quà. Xuất 1 hàng chính nếu còn. Chỉ tặng khi còn đủ cả hai quà. Nếu thiếu bất kỳ quà nào, giữ lần xuất hàng chính và hủy mọi thay đổi ở quà. Lỗi SQL phải hủy toàn bộ.',
'Trừ hàng chính có điều kiện và báo lỗi nếu không có hàng. Đặt mốc sau khi trừ thành công.|Dùng một UPDATE cho cả hai mã quà. Do Ma là khóa chính và Ton giảm 1, ROW_COUNT() bằng 2 đúng khi lấy đủ cặp.|Nếu chỉ lấy được một hoặc không có quà, quay về mốc. Sau đó COMMIT để giữ phần hàng chính. Khác với thiếu quà, ngoại lệ SQL đi qua handler hủy toàn bộ.',
`DELIMITER $$
CREATE PROCEDURE XuatKemQua()
BEGIN
  DECLARE so_qua INT;
  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN ROLLBACK; RESIGNAL; END;
  START TRANSACTION;
  UPDATE KhoQua SET Ton = Ton - 1 WHERE Ma = 1 AND Ton > 0;
  IF ROW_COUNT() <> 1 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Het hang chinh';
  END IF;
  SAVEPOINT da_xuat;
  UPDATE KhoQua SET Ton = Ton - 1 WHERE Ma IN (2, 3) AND Ton > 0;
  SET so_qua = ROW_COUNT();
  IF so_qua <> 2 THEN
    ROLLBACK TO SAVEPOINT da_xuat;
  END IF;
  COMMIT;
END$$
DELIMITER ;
CALL XuatKemQua();
SELECT Ma, Ton FROM KhoQua ORDER BY Ma;`,
'Với tồn (5, 3, 0), kết quả phải là (4, 3, 0). Nếu tồn ban đầu (5, 3, 1), kết quả là (4, 2, 0). Thử hàng chính bằng 0 để kiểm tra nhánh lỗi.'],
['4','16–20, 40–42','Quan sát hai lần đọc ở hai mức cô lập',
'Cho bảng InnoDB BangGia(Ma INT khóa chính, Gia INT) với mã 1 có giá 100. Dùng hai kết nối A và B để dự đoán và kiểm tra hai lần SELECT cùng dòng ở READ COMMITTED và REPEATABLE READ. Giữa hai lần đọc, B tăng giá 30 và COMMIT. Không có phiên khác ghi.',
'Mở hai cửa sổ dùng hai kết nối khác nhau vào cùng CSDL. Chạy tuần tự từng khối tại phiên được chú thích. SELECT thường của A không dùng FOR UPDATE.|Ở READ COMMITTED, mỗi SELECT nhất quán lấy ảnh chụp mới. Tại REPEATABLE READ, lần đọc nhất quán đầu tiên xác lập ảnh chụp cho các lần sau.|Để hai lượt thử độc lập, đưa giá về 100 trong một giao dịch đã cam kết trước khi bắt đầu lượt hai.',
`-- Lượt 1, phiên A
SET TRANSACTION ISOLATION LEVEL READ COMMITTED;
START TRANSACTION;
SELECT Gia FROM BangGia WHERE Ma = 1;
-- Phiên B
START TRANSACTION;
UPDATE BangGia SET Gia = Gia + 30 WHERE Ma = 1;
COMMIT;
-- Phiên A
SELECT Gia FROM BangGia WHERE Ma = 1;
COMMIT;

-- Khôi phục dữ liệu thử, phiên B
START TRANSACTION;
UPDATE BangGia SET Gia = 100 WHERE Ma = 1;
COMMIT;
-- Lượt 2, phiên A
SET TRANSACTION ISOLATION LEVEL REPEATABLE READ;
START TRANSACTION;
SELECT Gia FROM BangGia WHERE Ma = 1;
-- Phiên B
START TRANSACTION;
UPDATE BangGia SET Gia = Gia + 30 WHERE Ma = 1;
COMMIT;
-- Phiên A
SELECT Gia FROM BangGia WHERE Ma = 1;
COMMIT;`,
'Phiên A thấy 100 rồi 130 ở lượt 1, thấy 100 rồi 100 ở lượt 2. Sau COMMIT của A, một giao dịch mới đọc được 130. Chạy toàn bộ đoạn trong một kết nối sẽ làm sai thí nghiệm.'],
['8','6–9, 16–19','Tìm phim có diễn viên sinh năm 1960',
'Cho MovieStar(name khóa chính, birthdate DATE) và StarsIn(title, starName). Liệt kê mỗi tên phim đúng một lần nếu có ít nhất một diễn viên sinh năm 1960. Viết hai cách sử dụng IN và JOIN, chỉ ra vị trí đẩy điều kiện lọc trong cây.',
'Điều kiện sinh năm 1960 chỉ cần MovieStar. Dùng khoảng ngày từ 1/1/1960 đến trước 1/1/1961 để không phải trích năm từ từng dòng.|Giữ name sau khi lọc để đối chiếu với starName. Có thể kiểm tra tập tên bằng IN hoặc nối trong theo tên diễn viên.|Nhiều diễn viên có thể đóng cùng một phim. Cả hai cách đều cần DISTINCT trên title để đáp ứng yêu cầu mỗi tên phim một lần.',
`SELECT DISTINCT s.title
FROM StarsIn s
WHERE s.starName IN (
  SELECT m.name FROM MovieStar m
  WHERE m.birthdate >= '1960-01-01' AND m.birthdate < '1961-01-01'
);

SELECT DISTINCT s.title
FROM StarsIn s JOIN MovieStar m ON s.starName = m.name
WHERE m.birthdate >= '1960-01-01' AND m.birthdate < '1961-01-01';`,
'Phim A có hai diễn viên sinh trong năm 1960, phim B chỉ có diễn viên sinh ngày 01/01/1961. Mỗi truy vấn chỉ trả một dòng A. Không kết luận JOIN nhanh hơn nếu chưa xem kế hoạch.',
`p = birthdate ≥ 1960-01-01 ∧ birthdate < 1961-01-01
k = starName = name
π[title]                  π[title]
└─ σ[p ∧ k]               └─ ⋈[k]
   └─ ×                      ├─ StarsIn
      ├─ StarsIn             └─ π[name]
      └─ MovieStar               └─ σ[p] MovieStar`],
['8','12–14, 18–19','Đẩy phép chọn qua UNION và xử lý phủ định',
'Cho hai bảng KhoBac và KhoNam cùng lược đồ (MaHH INT, Ton INT NOT NULL, Ngung INT NOT NULL). Ngung chỉ nhận 0 hoặc 1. Tìm các mã hàng còn bán ở ít nhất một kho, mỗi mã xuất hiện một lần. Một dòng bị loại nếu Ton <= 0 hoặc Ngung = 1. Viết dạng lọc sau hợp rồi tối ưu bằng luật tương đương.',
'Phủ định cả điều kiện loại. Theo De Morgan, NOT (Ton <= 0 OR Ngung = 1) tương đương Ton > 0 AND Ngung <> 1.|Phép chọn phân phối qua phép hợp. Lọc ngay trên từng kho rồi mới chiếu MaHH vì sau đó không cần Ton và Ngung nữa.|Dùng UNION để loại trùng toàn bộ mã. Nếu dùng UNION ALL mà không có DISTINCT ngoài, một mã ở cả hai kho có thể xuất hiện hai lần.',
`-- Lọc sau hợp
SELECT DISTINCT MaHH FROM (
  SELECT MaHH, Ton, Ngung FROM KhoBac
  UNION
  SELECT MaHH, Ton, Ngung FROM KhoNam
) AS k
WHERE NOT (Ton <= 0 OR Ngung = 1);

-- Đẩy lọc và chiếu xuống từng nhánh
SELECT MaHH FROM KhoBac WHERE Ton > 0 AND Ngung <> 1
UNION
SELECT MaHH FROM KhoNam WHERE Ton > 0 AND Ngung <> 1;`,
'Mã 1 hợp lệ ở cả hai kho vẫn chỉ có một dòng. Mã 2 hết ở Bắc nhưng còn ở Nam vẫn được lấy. Mã 3 có tồn nhưng bị ngừng ở cả hai nơi thì bị loại.',
`p = Ton > 0 ∧ Ngung <> 1
π[MaHH]                ∪
└─ σ[p]                ├─ π[MaHH]
   └─ ∪                │  └─ σ[p] KhoBac
      ├─ KhoBac        └─ π[MaHH]
      └─ KhoNam           └─ σ[p] KhoNam`],
['8','19–27','Ước lượng chi phí và chọn thứ tự nối',
'Cho KhachHang K(MaKH khóa chính, Tinh), HoaDon H(MaHD khóa chính, MaKH, NgayLap) và DongHD D(MaHD, MaHH, SL). Tính tổng số lượng từng mặt hàng của khách ở Huế trong năm 2026. Có 10.000 khách, 5% ở Huế, 100.000 hóa đơn, 20% thuộc năm 2026 và mỗi đơn có 4 dòng. Giả sử phân bố đều, độc lập và mọi khóa ngoại đều khớp. So chi phí hai thứ tự nối nếu chỉ đếm số dòng đầu ra của từng phép nối trước GROUP BY.',
'Lọc K còn 500 khách, H còn 20.000 hóa đơn. Gọi hai tập đã lọc là K1 và H1. Khi nối chúng, ước lượng 5% của 20.000 hóa đơn thuộc khách ở Huế.|P1 nối K1 với H1 được 1.000 dòng, sau đó nối D được 4.000 dòng. Tổng theo mô hình đề bài là 5.000. P2 nối H1 với D được 80.000 dòng, sau đó nối K1 còn 4.000. Tổng là 84.000.|Chọn P1 theo tiêu chí đã cho. Viết SQL có đủ điều kiện, SUM theo MaHH và dùng EXPLAIN để xem kế hoạch thật. Thứ tự viết JOIN không ép MySQL chọn P1.',
`EXPLAIN SELECT d.MaHH, SUM(d.SL) AS TongSL
FROM KhachHang k JOIN HoaDon h ON h.MaKH = k.MaKH
JOIN DongHD d ON d.MaHD = h.MaHD
WHERE k.Tinh = 'Huế'
  AND h.NgayLap >= '2026-01-01' AND h.NgayLap < '2027-01-01'
GROUP BY d.MaHH;

SELECT d.MaHH, SUM(d.SL) AS TongSL
FROM KhachHang k JOIN HoaDon h ON h.MaKH = k.MaKH
JOIN DongHD d ON d.MaHD = h.MaHD
WHERE k.Tinh = 'Huế'
  AND h.NgayLap >= '2026-01-01' AND h.NgayLap < '2027-01-01'
GROUP BY d.MaHH;`,
'Hai phương án đều có 4.000 dòng trước khi nhóm. Chênh lệch chi phí giản lược là 79.000 dòng. Không xem đây là số mili giây hay số lần đọc đĩa, và chưa thể suy ra số mã hàng khác nhau.',
`P2                            P1
GROUP BY MaHH                 GROUP BY MaHH
└─ ⋈[MaKH] 4.000              └─ ⋈[MaHD] 4.000
   ├─ K1                         ├─ ⋈[MaKH] 1.000
   └─ ⋈[MaHD] 80.000             │  ├─ K1
      ├─ H1                      │  └─ H1
      └─ D                       └─ D`]
)
