// Mỗi mục gồm số slide, tên, kiến thức, ví dụ và điểm dễ nhầm.
const chapters = [
['1','Mở đầu','C_1_Modau','database',[
['2–18','Hệ quản trị cơ sở dữ liệu','DBMS quản lý cách định nghĩa, lưu, truy vấn và bảo vệ dữ liệu. Bộ xử lý truy vấn lập kế hoạch, bộ quản lý lưu trữ đọc và ghi, bộ quản lý giao dịch phối hợp các thay đổi. Mô hình quan hệ biểu diễn dữ liệu bằng bảng. Mô hình phân cấp dùng cây, mô hình mạng cho phép nhiều liên kết. NoSQL gồm nhiều dạng như tài liệu, đồ thị và khóa–giá trị.',
`SHOW DATABASES;
USE sakila;
SHOW TABLES;`,'Cơ sở dữ liệu là tập dữ liệu có tổ chức. MySQL là phần mềm quản trị tập dữ liệu đó. Một máy chủ có thể quản lý nhiều cơ sở dữ liệu.'],
['19–40','Máy chủ và công cụ khách','mysqld là tiến trình máy chủ. mysql là chương trình khách gửi SQL tới máy chủ. Khi kết nối, xác định host, cổng, tài khoản và bộ ký tự. Cổng giao thức MySQL cổ điển thường là 3306.',
`mysql -h localhost -P 3306 -u sinhvien -p sakila
mysql -u sinhvien -p sakila < baitap.sql`,'Chạy hai lệnh này ở terminal. -P viết hoa chỉ cổng, -p viết thường yêu cầu nhập mật khẩu. USE chỉ chọn CSDL cho phiên hiện tại.','Terminal'],
['41–46','Siêu dữ liệu và kết nối','INFORMATION_SCHEMA mô tả lược đồ, bảng và cột. Dùng SHOW khi cần kiểm tra nhanh và dùng SELECT khi cần lọc hay tổng hợp. mysqladmin status xem chỉ số máy chủ, processlist xem các kết nối.',
`SELECT TABLE_NAME, ENGINE
FROM information_schema.TABLES
WHERE TABLE_SCHEMA = DATABASE()
  AND TABLE_TYPE = 'BASE TABLE';
SHOW PROCESSLIST;`,'Trùng tên bảng giữa hai CSDL có thể làm sai kết quả. Lọc cả TABLE_SCHEMA và nhớ chọn CSDL trước khi dùng DATABASE().'],
['47–53','Cấu hình và biến hệ thống','Máy chủ đọc tùy chọn từ các nhóm như [mysqld] trong my.cnf hoặc my.ini. Phân biệt giá trị toàn cục với giá trị riêng trên kết nối. Với biến có cả hai phạm vi, phiên mới thường nhận giá trị mặc định từ GLOBAL.',
`SHOW VARIABLES LIKE 'port';
SELECT @@GLOBAL.autocommit, @@SESSION.autocommit;
SHOW STATUS LIKE 'Threads_connected';`,'SHOW STATUS hiển thị số liệu hoạt động. SHOW VARIABLES hiển thị cấu hình. Đổi GLOBAL không tự cập nhật giá trị SESSION của các kết nối đang mở.']
]],
['2.1','Các kiểu bảng dữ liệu','C_2_1_Cackieubangdl','table',[
['1–17, 68–69','Storage engine và MVCC','InnoDB hỗ trợ giao dịch, khóa mức dòng và khóa ngoại. MVCC dùng nhiều phiên bản của một dòng để phục vụ đọc nhất quán. MyISAM khóa bảng, không hỗ trợ rollback. MEMORY giữ dữ liệu trong RAM. MERGE có thể nhóm các bảng MyISAM cùng cấu trúc.',
`SHOW ENGINES;
CREATE TABLE Kho (
  MaHH INT PRIMARY KEY,
  Ton INT NOT NULL
) ENGINE = InnoDB;
SHOW CREATE TABLE Kho;`,'Một giao dịch ghi vào cả InnoDB và MyISAM không thể hoàn tác toàn bộ bằng ROLLBACK. Bảng MEMORY mất dữ liệu khi khởi động lại máy chủ.'],
['18–29, 51','Kiểu số, chuỗi và thời gian','DECIMAL(p,s) lưu số thập phân chính xác với p chữ số, trong đó s chữ số sau dấu thập phân. CHAR có độ dài cố định, VARCHAR có độ dài biến đổi. TEXT chứa văn bản, BLOB chứa dữ liệu nhị phân. DATE chỉ lưu ngày.',
`CREATE TABLE HoaDon (
  MaHD CHAR(8) PRIMARY KEY,
  GhiChu VARCHAR(200),
  Tong DECIMAL(14,2),
  NgayLap DATETIME,
  CapNhat TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);`,'FLOAT là số gần đúng. TIMESTAMP chuyển đổi theo múi giờ phiên khi ghi và đọc, DATETIME giữ nguyên ngày giờ nhập.'],
['30–45','Chỉ mục B-tree và Hash','Chỉ mục giúp định vị dòng theo khóa. B-tree duy trì thứ tự nên phù hợp cả so sánh bằng, tìm khoảng và một số ORDER BY. Hash phù hợp tra cứu bằng cả khóa. Loại chỉ mục khả dụng phụ thuộc engine.',
`CREATE INDEX ix_ngay ON HoaDon(NgayLap);
SHOW INDEX FROM HoaDon;
EXPLAIN SELECT MaHD FROM HoaDon
WHERE NgayLap >= '2026-01-01';`,'Mỗi chỉ mục tốn chỗ và tăng chi phí ghi. Có chỉ mục không đảm bảo optimizer chọn dùng nó, nhất là khi truy vấn lấy phần lớn bảng.'],
['46–50','Quy tắc tiền tố trái','Với B-tree trên (Ho, Ten, NgaySinh), các tiền tố liên tục từ trái là Ho, (Ho, Ten) và (Ho, Ten, NgaySinh). Đặt cột so sánh bằng trước cột lọc khoảng khi thiết kế cho ví dụ dưới.',
`CREATE INDEX ix_ten ON KhachHang(Ho, Ten, NgaySinh);
SELECT MaKH FROM KhachHang
WHERE Ho = 'Le' AND Ten = 'An'
  AND NgaySinh >= '2000-01-01';`,'Chỉ lọc Ten hoặc bỏ qua Ten để lọc NgaySinh sẽ mất một phần khả năng định vị theo tiền tố. Phân biệt quét chỉ mục với tra cứu trực tiếp.'],
['52–67','Tài khoản và phân quyền','Xác thực kiểm tra danh tính, phân quyền xác định thao tác được phép. Tài khoản MySQL gồm tên và host. Tạo tài khoản trước, cấp quyền theo phạm vi máy chủ, CSDL, bảng hoặc cột và kiểm tra bằng SHOW GRANTS.',
`-- Giả sử đã tạo tài khoản này
GRANT SELECT ON lop.SV TO 'trogiang'@'localhost';
SHOW GRANTS FOR 'trogiang'@'localhost';
REVOKE SELECT ON lop.SV FROM 'trogiang'@'localhost';`,'REVOKE thu hồi quyền, DROP USER xóa tài khoản. WITH GRANT OPTION cho phép cấp tiếp quyền. Hai host khác nhau có thể chỉ hai tài khoản khác nhau.']
]],
['2.2','Truy vấn và View','C_2_2_Truyvan','search',[
['1–7','JOIN và tự nối','INNER JOIN chỉ giữ cặp khớp. LEFT JOIN giữ mọi dòng trái, điền NULL cho bên phải khi thiếu. RIGHT JOIN làm ngược lại. Tự nối cần bí danh khác nhau. Ví dụ liệt kê cả sinh viên chưa có điểm môn CSDL.',
`SELECT s.MaSV, s.HoTen, d.Diem
FROM SV AS s LEFT JOIN Diem AS d
  ON d.MaSV = s.MaSV AND d.MaMH = 'CSDL';`,'Nếu chuyển d.MaMH vào WHERE, dòng có d.MaMH là NULL sẽ bị loại. MySQL không có cú pháp FULL OUTER JOIN trực tiếp.'],
['8–10','UNION và UNION ALL','Ghép dọc các kết quả có cùng số cột và kiểu tương thích theo vị trí. UNION loại dòng trùng, UNION ALL giữ các lần xuất hiện. Tên cột đầu ra lấy từ SELECT đầu.',
`SELECT HoTen AS Ten FROM SinhVien
UNION ALL
SELECT HoTen FROM GiangVien
ORDER BY Ten;`,'Hai người trùng tên sẽ gộp thành một dòng nếu dùng UNION và chỉ chọn tên. JOIN ghép cột theo quan hệ giữa dòng, khác cách ghép của UNION.'],
['11–23','Truy vấn con, ANY và ALL','Truy vấn con vô hướng dùng như một giá trị. IN kiểm tra thuộc tập, EXISTS kiểm tra tồn tại. Lớn hơn ANY nghĩa là hơn ít nhất một giá trị, lớn hơn ALL nghĩa là hơn mọi giá trị. Ví dụ tìm nhân viên chưa bán hàng.',
`SELECT n.MaNV FROM NhanVien n
WHERE NOT EXISTS (
  SELECT 1 FROM BanHang b WHERE b.MaNV = n.MaNV
);`,'NOT IN có thể cho UNKNOWN nếu tập con chứa NULL. Với tập rỗng, so sánh > ALL đúng và > ANY sai. Dùng dấu = với truy vấn con nhiều dòng gây lỗi.'],
['24–30','GROUP BY và HAVING','WHERE lọc từng dòng trước khi nhóm. GROUP BY xác định mỗi nhóm kết quả. HAVING lọc sau tổng hợp. Ví dụ lấy khách có ít nhất hai đơn trong năm 2026.',
`SELECT MaKH, COUNT(*) AS SoDon, SUM(Tong) AS DoanhThu
FROM DonHang
WHERE Ngay >= '2026-01-01' AND Ngay < '2027-01-01'
GROUP BY MaKH
HAVING COUNT(*) >= 2;`,'COUNT(cột) bỏ NULL. COUNT(*) vẫn đếm dòng bù của LEFT JOIN. Muốn đếm số đơn, hãy đếm khóa đơn và kiểm tra xem phép nối có nhân bản đơn hay không.'],
['31–39','Tìm kiếm toàn văn','Tạo chỉ mục FULLTEXT trên nhóm cột văn bản rồi dùng MATCH ... AGAINST. Chế độ tự nhiên xếp hạng theo độ liên quan. BOOLEAN MODE dùng dấu + cho từ bắt buộc, dấu - cho từ cần loại.',
`ALTER TABLE news ADD FULLTEXT (title, content);
SELECT id, title FROM news
WHERE MATCH(title, content)
  AGAINST('+mysql -oracle' IN BOOLEAN MODE);`,'FULLTEXT tìm theo từ, khác LIKE tìm chuỗi con. Kiểm tra danh sách từ dừng, độ dài từ và nhóm cột đã lập chỉ mục.'],
['40–52','View và giới hạn cập nhật','View lưu định nghĩa truy vấn. Có thể dùng như bảng trong SELECT, xem bằng SHOW CREATE VIEW, thay đổi bằng ALTER VIEW và xóa bằng DROP VIEW. Ví dụ tính điểm trung bình có trọng số của các môn đã có điểm.',
`CREATE VIEW SV_DTB AS
SELECT s.MaSV, s.HoTen,
  SUM(d.Diem*m.SoTC) / NULLIF(SUM(m.SoTC),0) AS DTB
FROM SV s LEFT JOIN SVD d
  ON s.MaSV = d.MaSV AND d.Diem IS NOT NULL
LEFT JOIN MH m ON m.MaMH = d.MaMH
GROUP BY s.MaSV, s.HoTen;`,'View có GROUP BY hoặc hàm tổng hợp không cập nhật trực tiếp được. Khi chèn qua view đơn giản, cần cấp giá trị cho cột bắt buộc không có mặc định của bảng gốc.']
]],
['3','Thủ tục và hàm','C_3_Stored_Procedure','code',[
['1–14','Thủ tục lưu trữ (Stored Procedure)','Thủ tục là một nhóm câu lệnh SQL được lưu trong cơ sở dữ liệu và thực thi bằng CALL. Ví dụ dưới đây tính tổng doanh thu của một nhân viên theo mã được truyền vào.',
`DELIMITER $$
CREATE PROCEDURE TongDoanhThu(IN p_MaNV INT)
BEGIN
    SELECT COALESCE(SUM(SoLuong * DonGia), 0) AS TongTien
    FROM BanHang WHERE MaNV = p_MaNV;
END$$
DELIMITER ;
CALL TongDoanhThu(101);`,'DELIMITER đổi dấu kết thúc lệnh ở công cụ khách. Vẫn cần dấu ; sau từng lệnh trong BEGIN … END. Nếu đặt tham số trùng tên cột, điều kiện MaNV = MaNV có thể đúng cho mọi dòng.'],
['15–22','Biến, phạm vi và tham số IN, OUT, INOUT','Cần dùng một giá trị trong khối lệnh, sau khi gọi thủ tục hay ở một kết nối khác? Phạm vi xác định nơi có thể gọi tên biến. IN, OUT và INOUT xác định chiều truyền giá trị giữa thủ tục và bên gọi.',
`DELIMITER $$
CREATE PROCEDURE ThuThamSo(IN p_x INT, INOUT p_tong INT, OUT p_cu INT)
BEGIN
  DECLARE v_cu INT DEFAULT p_tong;
  SET p_x = p_x + 1;
  SET p_cu = v_cu;
  SET p_tong = v_cu + p_x;
END$$
DELIMITER ;
SET @x = 5, @tong = 7, @cu = 99;
CALL ThuThamSo(@x, @tong, @cu);
SELECT @x, @tong, @cu;`,'Nếu tham số tên customer_id, WHERE customer_id = customer_id có thể so tham số với chính nó và lấy mọi dòng khi tham số khác NULL. Viết WHERE r.customer_id = p_customer_id. Tiền tố p_ cho tham số và v_ cho biến cục bộ là quy ước tự chọn. Dấu @ thực sự đổi loại biến.'],
['23–33','Rẽ nhánh IF và CASE','IF … THEN … ELSEIF … ELSE … END IF xử lý nhiều điều kiện. CASE đơn so một biểu thức với các giá trị, CASE tìm kiếm kiểm tra từng điều kiện và chạy nhánh đúng đầu tiên.',
`-- Trong thân thủ tục có tham số a, b
CASE
  WHEN a > 20 THEN SET b = b + 20;
  WHEN a > 10 THEN SET b = b + 10;
  ELSE SET b = -1;
END CASE;`,'Slide 33 đặt a > 10 trước a > 20. Với a = 35, b = 0, bản đó cho 10. Đảo thứ tự như mẫu thì kết quả là 20. Phân biệt END CASE của câu lệnh với END của biểu thức CASE.'],
['34–39','Vòng lặp WHILE, REPEAT và LOOP','WHILE kiểm tra trước nên có thể chạy 0 lần. REPEAT kiểm tra sau và dừng khi UNTIL đúng. LOOP lặp đến khi thoát. LEAVE ra khỏi vòng có nhãn, ITERATE chuyển sang lượt kế tiếp.',
`DECLARE i INT DEFAULT 0;
DECLARE tong INT DEFAULT 0;
lap: LOOP
  SET i = i + 1;
  IF i > 5 THEN LEAVE lap; END IF;
  IF MOD(i,2) = 0 THEN ITERATE lap; END IF;
  SET tong = tong + i;
END LOOP lap;
SELECT tong; -- 1 + 3 + 5 = 9`,'Tăng biến đếm trước ITERATE để tránh kẹt vòng lặp. Với REPEAT, viết UNTIL điều_kiện END REPEAT, không chèn dấu ; ngay sau điều kiện.'],
['40–45','Hàm lưu trữ (Stored Function)','Hàm trả về một giá trị có kiểu khai báo bằng RETURNS. Dùng RETURN để kết thúc và trả giá trị trong thân hàm. Có thể gọi hàm trong SELECT hoặc UPDATE. Thủ tục có thể trả nhiều tập kết quả hoặc nhiều tham số OUT.',
`DELIMITER $$
CREATE FUNCTION ThanhTien(sl INT, gia DECIMAL(12,2))
RETURNS DECIMAL(20,2) DETERMINISTIC NO SQL
BEGIN
  RETURN sl * gia;
END$$
DELIMITER ;
SELECT ThanhTien(3, 25000);`,'Không dùng CALL cho hàm. Hàm truy vấn bảng nên khai báo READS SQL DATA. Cùng tham số có thể cho giá trị khác khi dữ liệu thay đổi, nên cân nhắc trước khi ghi DETERMINISTIC.'],
['46–52','Con trỏ (Cursor)','Dùng khi cần xử lý tuần tự từng dòng. Khai báo biến, khai báo cursor, rồi khai báo handler. Mở bằng OPEN, dùng FETCH … INTO trong vòng lặp và CLOSE khi xong. Cursor MySQL chỉ đọc và chỉ tiến về phía trước.',
`DECLARE het BOOL DEFAULT FALSE;
DECLARE ma INT;
DECLARE c CURSOR FOR SELECT MaSV FROM SV;
DECLARE CONTINUE HANDLER FOR NOT FOUND SET het = TRUE;
OPEN c;
doc: LOOP
  FETCH c INTO ma;
  IF het THEN LEAVE doc; END IF;
  CALL CapNhatMotSV(ma);
END LOOP;
CLOSE c;`,'Kiểm tra cờ ngay sau FETCH. Nếu xử lý trước khi kiểm tra, lượt đọc thất bại có thể khiến dòng cuối bị xử lý hai lần. SELECT … INTO rỗng cũng có thể kích hoạt NOT FOUND.'],
['53–59','Xử lý lỗi (Handler)','CONTINUE cho phép tiếp tục sau lệnh phát sinh điều kiện. EXIT thoát khối khai báo handler. Có thể bắt theo mã MySQL, SQLSTATE hoặc nhóm điều kiện. Lớp 01 là SQLWARNING, 02 là NOT FOUND, SQLEXCEPTION loại trừ 00, 01 và 02.',
`-- Khối trong thủ tục
BEGIN
  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ROLLBACK;
    RESIGNAL;
  END;
  START TRANSACTION;
  INSERT INTO Kho(MaHH, Ton) VALUES (1, 50);
  COMMIT;
END;`,'EXIT không tự ROLLBACK. CONTINUE có thể làm chương trình đi tiếp tới COMMIT dù một lệnh đã lỗi. Không tham chiếu nhãn vòng ngoài bằng ITERATE bên trong handler của khối đó.'],
['60–74, 87','Bộ kích hoạt (Trigger)','Trigger chạy theo từng dòng khi INSERT, UPDATE hoặc DELETE trên bảng. BEFORE dùng để kiểm tra hoặc sửa NEW, AFTER thường ghi nhật ký. INSERT chỉ có NEW, DELETE chỉ có OLD và UPDATE có cả hai.',
`CREATE TRIGGER tinh_tien
BEFORE INSERT ON BanHang
FOR EACH ROW
SET NEW.ThanhTien = NEW.SoLuong * NEW.DonGia;

SHOW TRIGGERS;`,'Không sửa OLD hoặc gán NEW trong AFTER. Không tự COMMIT trong trigger. Nếu có nhiều trigger cùng thời điểm và sự kiện, dùng FOLLOWS hoặc PRECEDES để nêu thứ tự. Sửa nội dung bằng cách xóa và tạo lại.'],
['75–86','Sự kiện theo lịch (Event)','Sự kiện chạy theo thời gian. AT dành cho một lần, EVERY cho lịch lặp, STARTS và ENDS giới hạn thời gian. DO có thể gọi thủ tục. Dùng SHOW EVENTS để xem, ALTER EVENT để sửa và DROP EVENT để xóa.',
`SHOW VARIABLES LIKE 'event_scheduler';
CREATE EVENT tong_ket
ON SCHEDULE EVERY 1 DAY
STARTS CURRENT_DATE + INTERVAL 1 DAY
DO CALL ChotNgay(CURRENT_DATE - INTERVAL 1 DAY);
SHOW EVENTS;`,'Tạo event thành công chưa chắc lịch chạy. Kiểm tra event_scheduler, trạng thái ENABLE và múi giờ. Chạy lúc 0 giờ phải chọn dữ liệu của ngày vừa qua.']
]],

['4','Quản lý giao dịch','C_4_Transaction','repeat',[
['1–12','Giao dịch, ACID và trạng thái','Giao dịch gom các thao tác thành một đơn vị. Atomicity yêu cầu tất cả cùng thành công hoặc cùng hủy. Consistency bảo toàn ràng buộc. Isolation kiểm soát tương tác đồng thời. Durability giữ kết quả đã cam kết sau sự cố. Sau lệnh cuối, giao dịch còn chờ xác nhận trước khi committed, hoặc thất bại và phải hoàn tác.',
`-- Minh họa trên hai tài khoản đã tồn tại
START TRANSACTION;
UPDATE TaiKhoan SET SoDu = SoDu - 100 WHERE Ma = 1;
UPDATE TaiKhoan SET SoDu = SoDu + 100 WHERE Ma = 2;
ROLLBACK; -- thử nghiệm, không lưu thay đổi`,'BEGIN … END của thủ tục chỉ gom câu lệnh. Để chuyển tiền thực tế, cần kiểm tra cả số dư, số dòng bị tác động và xử lý lỗi trước khi COMMIT.'],
['13–18','Các bất thường khi đọc và ghi','Dirty read là đọc dữ liệu chưa commit. Non-repeatable read là cùng dòng được đọc lại nhưng giá trị đã đổi. Phantom read là tập dòng thỏa điều kiện thay đổi. Lost update là ghi đè kết quả cập nhật của phiên khác.',
`-- Hai phiên cùng đọc 500 rồi cùng ghi 400 sẽ mất một lần trừ.
-- Trừ trực tiếp dựa trên giá trị hiện tại
UPDATE TaiKhoan SET SoDu = SoDu - 100
WHERE Ma = 1 AND SoDu >= 100;
SELECT ROW_COUNT();`,'Nếu A, B, C đều có 500, chuyển 100 từ A cho từng B và C phải cho 300, 600, 600. Tổng 1.600 báo hiệu một lần trừ đã bị mất.'],
['19–20, 40–42','Bốn mức cô lập','Theo bảng lý thuyết, READ UNCOMMITTED cho phép cả ba lỗi đọc. READ COMMITTED ngăn đọc bẩn. REPEATABLE READ ngăn thêm đọc không lặp lại. SERIALIZABLE ngăn cả ba. InnoDB mặc định REPEATABLE READ, các lần đọc nhất quán thông thường cùng giao dịch dùng chung ảnh chụp sau lần đọc đầu.',
`SET TRANSACTION ISOLATION LEVEL READ COMMITTED;
START TRANSACTION;
SELECT SoDu FROM TaiKhoan WHERE Ma = 1;
COMMIT;
SELECT @@SESSION.transaction_isolation;`,'SET TRANSACTION không kèm phạm vi chỉ áp dụng cho giao dịch kế tiếp. SET SESSION đổi mặc định của phiên. Đừng suy từ bảng lý thuyết rằng hai SELECT thường của InnoDB ở REPEATABLE READ luôn thấy dòng mới.'],
['21–31, 46','Lịch thi hành và tính khả tuần tự','Lịch tuần tự chạy xong từng giao dịch. Lịch xen kẽ vẫn có thể tương đương tuần tự. Để xét khả tuần tự xung đột, tìm hai thao tác khác giao dịch, cùng dữ liệu, ít nhất một ghi. Vẽ cạnh từ giao dịch đi trước đến giao dịch đi sau.',
`r1(A) w1(A) r2(A) w2(A) r2(B) w2(B) r1(B)
A tạo cạnh T1 → T2
B tạo cạnh T2 → T1
Có chu trình, lịch không khả tuần tự xung đột.`,'Hai lần đọc không xung đột. Đừng chỉ so kết quả cuối trên một bộ dữ liệu. Nếu đồ thị không có chu trình, một thứ tự tô pô cho lịch tuần tự tương đương.','Lịch thi hành'],
['32–36','START TRANSACTION và xử lý lỗi','Dùng START TRANSACTION trước nhóm thao tác. COMMIT xác nhận, ROLLBACK hủy phần chưa cam kết trên bảng hỗ trợ giao dịch. Trong thủ tục, khai báo handler trước các lệnh thực thi. Tự phát tín hiệu khi điều kiện nghiệp vụ thất bại.',
`-- Trong thủ tục có tham số p_ma
DECLARE EXIT HANDLER FOR SQLEXCEPTION
BEGIN
  ROLLBACK;
  RESIGNAL;
END;
START TRANSACTION;
UPDATE Kho SET Ton = Ton - 1 WHERE MaHH = p_ma AND Ton > 0;
IF ROW_COUNT() <> 1 THEN
  SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Het hang';
END IF;
COMMIT;`,'UPDATE khớp 0 dòng không nhất thiết gây ngoại lệ. Kiểm tra ROW_COUNT() ngay sau UPDATE. Không đặt CREATE TABLE hoặc TRUNCATE trong chuỗi cần hoàn tác vì có thể gây commit ngầm.'],
['37–39','SAVEPOINT và autocommit','Mặc định autocommit bật nên mỗi lệnh thành công ngoài giao dịch tường minh được cam kết riêng. SAVEPOINT đánh dấu vị trí để quay lại một phần. RELEASE SAVEPOINT bỏ mốc.',
`START TRANSACTION;
UPDATE Kho SET Ton = Ton + 5 WHERE MaHH = 1;
SAVEPOINT sau_nhap;
UPDATE Kho SET Ton = Ton + 4 WHERE MaHH = 2;
ROLLBACK TO SAVEPOINT sau_nhap;
COMMIT;`,'ROLLBACK TO không kết thúc giao dịch. Ví dụ vẫn lưu lần cộng 5. Đổi autocommit từ 0 sang 1 có thể cam kết phần đang làm dở.'],
['43–45','Khóa bảng READ và WRITE','Trên bảng không hỗ trợ giao dịch như MyISAM, có thể phối hợp truy cập bằng LOCK TABLES. READ cho phép phiên khác đọc nhưng chặn ghi. WRITE dành quyền đọc và ghi cho phiên giữ khóa. Giải phóng bằng UNLOCK TABLES.',
`LOCK TABLES KhoCu WRITE;
UPDATE KhoCu SET Ton = Ton + 1 WHERE MaHH = 1;
UNLOCK TABLES;`,'Khóa không tạo khả năng hoàn tác cho MyISAM. LOCK TABLES có thể gây commit ngầm. Với InnoDB, ưu tiên giao dịch và khóa dòng phù hợp.']
]],
['8','Xử lý và tối ưu truy vấn','C_8_XulyTruyvan','tree',[
['1–10','Quy trình xử lý truy vấn','Scan nhận diện từ khóa và tên. Parse kiểm tra cú pháp. Validate kiểm tra bảng, cột và kiểu dữ liệu. Sau đó hệ quản trị xây cây logic, viết lại, chọn phương án, sinh mã và thực thi. Tối ưu nhằm giảm thời gian, CPU, bộ nhớ và I/O mà vẫn giữ kết quả.',
`SELECT HoTen FROM SV WHERE DTB > 7;
-- Cây logic từ lá lên gốc
-- SV → σ(DTB > 7) → π(HoTen)`,'Sai cú pháp như thiếu tên cột sau SELECT khác với tên cột viết đúng cú pháp nhưng không tồn tại. Lỗi sau thuộc bước kiểm tra ngữ nghĩa.'],
['11–14','Phép chọn σ và phép chiếu π','σ giữ dòng thỏa điều kiện. π giữ các thuộc tính cần thiết. Có thể tách phép chọn chứa AND, đổi chỗ các phép chọn và gộp các phép chiếu lồng nhau khi vẫn đủ cột.',
`π[HoTen] σ[Nganh='HTTT' ∧ DTB>7] (SV)
≡ π[HoTen] σ[DTB>7] σ[Nganh='HTTT'] (SV)
≡ π[HoTen] σ[DTB>7] π[HoTen,DTB] σ[Nganh='HTTT'] (SV)`,'Không bỏ DTB trước lúc lọc DTB. Không tách OR thành hai phép chọn liên tiếp vì như vậy biến OR thành AND. Trong SQL, SELECT còn giữ dòng trùng nếu thiếu DISTINCT.','Đại số quan hệ'],
['15–18','Luật tương đương của phép nối','Với nối trong, có thể đổi thứ tự hai vế và kết hợp lại khi giữ đúng điều kiện nối. Đẩy điều kiện chỉ liên quan một bảng xuống bảng đó. Phép chọn có thể phân phối qua hợp và giao tương thích.',
`σ[R.A='a' ∧ R.C=S.C] (R × S)
≡ σ[R.A='a'] (R) ⋈[R.C=S.C] S

σ[p] (R ∪ S) ≡ σ[p](R) ∪ σ[p](S)`,'Điều kiện R.C = S.C cần cả hai bảng. Không đẩy riêng xuống R. Các phép đổi chỗ của INNER JOIN không áp dụng tùy ý cho LEFT JOIN.','Đại số quan hệ'],
['19–22','Xây dựng và tối ưu cây truy vấn','Đọc cây từ lá là bảng đến gốc là kết quả. Tách điều kiện, chọn sớm, thay tích Đề-các kèm điều kiện nối bằng JOIN rồi chiếu sớm để giảm bề rộng. Giữ các khóa nối cho đến khi dùng xong.',
`SELECT r.B, s.D
FROM R AS r JOIN S AS s ON r.C = s.C
WHERE r.A = 'a';
-- π[B,D] (π[B,C](σ[A='a']R) ⋈[R.C=S.C] π[C,D](S))`,'Bỏ C khi chiếu sớm làm mất khóa nối. Viết JOIN rõ ràng giúp kiểm tra logic nhưng không đảm bảo nhanh hơn câu tương đương đã được optimizer viết lại.'],
['23–27','Kế hoạch logic, vật lý và chi phí','Kế hoạch logic mô tả phép toán và thứ tự. Mỗi kế hoạch có thể có nhiều cách thực thi vật lý như quét bảng, dò chỉ mục hoặc các thuật toán nối khác nhau. So chi phí đọc ghi khối, tệp tạm, CPU, bộ đệm và truyền dữ liệu.',
`EXPLAIN SELECT h.MaHH, h.TenHH, b.SoLuong
FROM HangHoa h JOIN BanHang b ON h.MaHH = b.MaHH
WHERE h.MaNCC = 'X1';`,'EXPLAIN mô tả kế hoạch ước lượng. rows không phải số dòng kết quả thực tế. Chi phí thấp theo ước lượng không bảo đảm thời gian ngắn nhất trên mọi bộ dữ liệu.']
]]
];
