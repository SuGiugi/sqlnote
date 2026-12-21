const labStart=essays.length
const labs=[
 ['Lab-01-CauHinhTruyCap','Cấu hình và quản lý truy cập','Tách cổng máy chủ, mặc định của máy khách và quyền tài khoản.','mysql.user · sakila.*','Dùng bản MySQL thực hành riêng. Đặt port=3307 trong [mysqld] và [client] của my.cnf hoặc my.ini. Khởi động lại dịch vụ rồi kết nối TCP để kiểm tra đúng cổng. Trên Unix, localhost có thể dùng socket và bỏ qua cổng.'],
 ['Lab-02-TruyVan','Truy vấn dữ liệu thuê phim','Xác định đề cần đếm phim, đĩa hay lượt thuê trước khi nối bảng.','customer → rental → inventory → film','Một film_id có nhiều inventory_id. Mỗi đĩa có thể được thuê nhiều lần. Dùng inventory.store_id để xác định cửa hàng của đĩa. Tháng 2/2006 được tính theo ngày bắt đầu thuê, từ 01/02 đến trước 01/03.'],
 ['Lab-03-StoredProcedure','Thủ tục và hàm','Chọn đối tượng theo kết quả cần trả và cách gọi.','film_category → film → inventory → rental','Thủ tục trả danh sách bằng SELECT và gọi qua CALL. Hàm trả một giá trị để đưa vào SELECT. Khi đề yêu cầu duyệt từng phim, khai báo biến trước cursor và handler sau cursor. Dữ liệu Sakila cũ nên tháng trước có thể không phát sinh lượt thuê.'],
 ['Lab-04_Trigger_View','Trigger và View','Tách sự kiện ghi dữ liệu khỏi truy vấn phục vụ báo cáo.','payment → customer · rental → inventory','Trigger theo dõi từng dòng INSERT hoặc UPDATE. View lưu cách truy vấn. Kiểm tra SHOW CREATE VIEW trước khi sửa. Chỉ thử các lệnh thay đổi cấu trúc trên bản sao Sakila vì DDL có thể tự cam kết giao dịch.']
]
function lab(n,...item){essays.push(['Lab 0'+n,...item])}
lab(1,'1–4, 8','Kiểm tra cổng và phạm vi đăng nhập',
'Máy chủ phải nghe ở cổng 3307. Làm sao kết nối không cần gõ cổng, xác định tài khoản root được khớp và kiểm tra phạm vi host? Trình bày cách đổi mật khẩu và tắt máy chủ lab.',
'Đặt port=3307 trong cả [mysqld] và [client]. Sau khi khởi động lại dịch vụ, chạy mysql --protocol=TCP -h 127.0.0.1 -u root -p từ terminal. Nếu cấu hình client chưa nhận, thêm -P 3307.|So sánh USER() với CURRENT_USER(). Kiểm tra từng dòng Host của root. Một host ngoài máy cục bộ chỉ cho thấy khả năng khớp tài khoản, còn phụ thuộc địa chỉ lắng nghe và mạng. Giữ root cục bộ, dùng tài khoản giới hạn quyền khi cần thử từ máy khác.|Trên máy thực hành, dùng ALTER USER cho đúng tài khoản và lưu mật khẩu mới. Chỉ sau khi hoàn tất các bài, dùng mysqladmin --protocol=TCP -h 127.0.0.1 -u root -p shutdown tại terminal.',
`SELECT @@port, USER(), CURRENT_USER();
SELECT User, Host, account_locked FROM mysql.user WHERE User = 'root';
SHOW GRANTS;
-- Chỉ đổi trên máy lab sau khi đối chiếu tài khoản:
-- ALTER USER 'root'@'localhost' IDENTIFIED BY RANDOM PASSWORD;`,
'Cổng trả về phải là 3307. Nếu chỉ có root@localhost thì chưa có tài khoản root dành cho máy từ xa. Không dùng lệnh shutdown trên máy chủ dùng chung.')
lab(1,'5–7','Tạo tài khoản chỉ đọc Sakila',
'Tạo demo chỉ đăng nhập cục bộ và được đọc mọi bảng Sakila. Kiểm tra bằng chính tài khoản đó mà không làm thay đổi dữ liệu.',
'Dùng tài khoản quản trị tạo mới demo@localhost và lưu mật khẩu do MySQL sinh. Mẫu dùng mật khẩu ngẫu nhiên thay cho mật khẩu minh họa trong PDF.|Cấp SELECT ở phạm vi sakila.* rồi kiểm tra SHOW GRANTS. Kiểm tra không tồn tại tài khoản demo khác cho host từ xa.|Đăng nhập lại bằng mysql -u demo -p trên máy chủ. Thử SELECT rồi thử UPDATE với điều kiện luôn sai để không đổi dòng nào kể cả khi cấu hình nhầm.',
`SELECT User, Host FROM mysql.user WHERE User='demo';
CREATE USER 'demo'@'localhost' IDENTIFIED BY RANDOM PASSWORD;
GRANT SELECT ON sakila.* TO 'demo'@'localhost';
SHOW GRANTS FOR 'demo'@'localhost';

-- Chạy riêng trong phiên demo
SELECT CURRENT_USER();
SELECT title FROM sakila.film LIMIT 3;
UPDATE sakila.film SET title = title WHERE 1 = 0;`,
'SELECT phải chạy, UPDATE phải bị từ chối. Nếu UPDATE chạy và báo 0 dòng, demo vẫn có quyền ghi. Dừng nếu tài khoản demo đã tồn tại để kiểm tra quyền cũ.')
lab(2,'1','Khách chưa trả đĩa tại cửa hàng 2',
'Liệt kê khách hàng và phim thuê trong tháng 2/2006 ở cửa hàng 2 mà đến nay vẫn chưa trả.',
'Bắt đầu từ rental vì cần từng lượt thuê. Nối customer lấy tên và inventory lấy mã cửa hàng của đĩa.|Nối film theo film_id, lọc return_date IS NULL và khoảng ngày nửa mở.',
`SELECT r.rental_id, c.customer_id, c.first_name, c.last_name,
       f.title, i.inventory_id, r.rental_date
FROM rental r JOIN customer c ON c.customer_id=r.customer_id
JOIN inventory i ON i.inventory_id=r.inventory_id
JOIN film f ON f.film_id=i.film_id
WHERE i.store_id=2 AND r.return_date IS NULL
  AND r.rental_date >= '2006-02-01' AND r.rental_date < '2006-03-01';`,
'Không lọc theo customer.store_id. Một khách có thể thuê nhiều đĩa, giữ rental_id để phân biệt các lượt.')
lab(2,'2a–b','Tìm đồng thời drama và teacher',
'Tìm phim có cả drama và teacher trong description của film_text bằng LIKE và FULLTEXT. Không tính từ chỉ có trong tiêu đề.',
'Hai LIKE nối bằng AND cho phép hai chuỗi xuất hiện theo bất kỳ thứ tự nào.|Kiểm tra chỉ mục. Sakila thường có FULLTEXT(title, description). Tạo thêm chỉ mục riêng trên description một lần nếu chưa có để MATCH đúng cột.|Dùng Boolean Mode với dấu + trước mỗi từ. LIKE có thể khớp chuỗi con nên số kết quả hai cách có thể khác.',
`SELECT film_id, title FROM film_text
WHERE description LIKE '%drama%' AND description LIKE '%teacher%';

SHOW INDEX FROM film_text;
-- Chạy một lần trên bản sao nếu thiếu chỉ mục riêng
ALTER TABLE film_text ADD FULLTEXT ft_desc_lab(description);
SELECT film_id, title FROM film_text
WHERE MATCH(description) AGAINST('+drama +teacher' IN BOOLEAN MODE);`,
'“A teacher in a drama” khớp cả hai. “Dramatic teacher” có thể khớp LIKE dù không có từ drama đứng riêng.')
lab(2,'3','Top 10 phim được thuê nhiều nhất',
'Tìm mười phim có nhiều lượt thuê nhất tháng 2/2006 bằng hai cách, truy vấn con và phép nối. Khi bằng nhau, ưu tiên mã phim nhỏ hơn.',
'Mỗi dòng rental tương ứng một lượt. Gộp mọi bản sao cùng film_id.|Cách một đếm trong truy vấn con tương quan. Cách hai nối rồi GROUP BY. Loại phim không có lượt và sắp cùng tiêu chí.',
`SELECT f.film_id, f.title,
  (SELECT COUNT(*) FROM inventory i JOIN rental r USING(inventory_id)
   WHERE i.film_id=f.film_id AND r.rental_date >= '2006-02-01'
     AND r.rental_date < '2006-03-01') AS luot
FROM film f HAVING luot > 0
ORDER BY luot DESC, f.film_id LIMIT 10;

SELECT f.film_id, f.title, COUNT(*) AS luot
FROM film f JOIN inventory i USING(film_id)
JOIN rental r USING(inventory_id)
WHERE r.rental_date >= '2006-02-01' AND r.rental_date < '2006-03-01'
GROUP BY f.film_id, f.title
ORDER BY luot DESC, f.film_id LIMIT 10;`,
'Hai danh sách phải trùng cả thứ tự. Trên Sakila mẫu, CLUB GRAFFITI đứng đầu theo quy tắc phá hòa với 2 lượt. COUNT(DISTINCT inventory_id) sẽ bỏ sót lượt khi một đĩa được thuê lại.')
lab(2,'4','Thống kê lượt thuê theo cửa hàng',
'Liệt kê tất cả cửa hàng và số lượt thuê trong tháng 2/2006, kể cả cửa hàng không có lượt. Sắp giảm dần.',
'Bắt đầu từ store, nối trái lần lượt với inventory và rental.|Đặt thời gian trong ON để giữ cửa hàng không có lượt. Đếm khóa rental_id thay vì COUNT(*).',
`SELECT s.store_id, COUNT(r.rental_id) AS luot
FROM store s LEFT JOIN inventory i ON i.store_id=s.store_id
LEFT JOIN rental r ON r.inventory_id=i.inventory_id
  AND r.rental_date >= '2006-02-01' AND r.rental_date < '2006-03-01'
GROUP BY s.store_id ORDER BY luot DESC, s.store_id;`,
'Trên Sakila mẫu, cửa hàng 1 có 92 lượt và cửa hàng 2 có 90 lượt. Đổi sang tháng không có dữ liệu. Mỗi cửa hàng vẫn phải xuất hiện với số lượt bằng 0.')
lab(2,'5','Đĩa Dinosaur còn có thể cho thuê',
'Liệt kê từng đĩa ở cửa hàng 1 có tiêu đề chứa dinosaur và hiện không có lượt thuê chưa trả.',
'Lọc theo inventory.store_id và tiêu đề film. Đầu ra phải có mã đĩa.|Dùng NOT EXISTS để loại đĩa có ít nhất một lượt đang mở. Đĩa chưa từng được thuê vẫn hợp lệ.',
`SELECT i.inventory_id, f.film_id, f.title
FROM inventory i JOIN film f USING(film_id)
WHERE i.store_id=1 AND LOWER(f.title) LIKE '%dinosaur%'
  AND NOT EXISTS (SELECT 1 FROM rental r
                  WHERE r.inventory_id=i.inventory_id
                    AND r.return_date IS NULL);`,
'Một đĩa có lần thuê cũ đã trả và lần mới chưa trả phải bị loại. Chỉ lọc return_date IS NOT NULL sẽ lấy nhầm đĩa này.')
lab(3,'1','Lọc phim theo hai tham số tùy chọn',
'Viết displayFilmInfo nhận mã thể loại và mã ngôn ngữ. Tham số 0 bỏ qua bộ lọc tương ứng. Quy ước thêm rằng cả hai bằng 0 thì trả mọi phim.',
'Ngôn ngữ nằm trên film, còn thể loại nằm trên film_category.|Dùng OR bên trong từng bộ lọc và AND giữa hai bộ. EXISTS tránh lặp phim khi có nhiều thể loại.',
`DELIMITER $$
CREATE PROCEDURE displayFilmInfo(IN p_cat INT, IN p_lang INT)
BEGIN
  SELECT f.* FROM film f
  WHERE (p_lang=0 OR f.language_id=p_lang)
    AND (p_cat=0 OR EXISTS (
      SELECT 1 FROM film_category fc
      WHERE fc.film_id=f.film_id AND fc.category_id=p_cat
    ));
END$$
DELIMITER ;
CALL displayFilmInfo(1,1);
CALL displayFilmInfo(1,0);
CALL displayFilmInfo(0,1);
CALL displayFilmInfo(0,0);`,
'Kết quả (1,1) phải là tập con của cả (1,0) và (0,1). Với (0,0), số dòng phải bằng số phim.')
lab(3,'2','Hàm đếm lượt thuê trong tháng',
'Viết hàm nhận cửa hàng, tháng, năm rồi gọi trong SELECT để thống kê từng cửa hàng tháng 2/2006.',
'Tính ngày đầu tháng từ ngày đầu năm. Trả NULL khi tháng không hợp lệ.|Đếm rental theo cửa hàng của inventory, lấy cận trên là ngày đầu tháng sau. Hàm đọc bảng nên khai báo READS SQL DATA.',
`DELIMITER $$
CREATE FUNCTION SoLuot(p_store INT, p_thang INT, p_nam INT)
RETURNS BIGINT READS SQL DATA
BEGIN
  DECLARE d DATE;
  IF p_thang IS NULL OR p_thang NOT BETWEEN 1 AND 12 THEN
    RETURN NULL;
  END IF;
  SET d = MAKEDATE(p_nam,1) + INTERVAL (p_thang-1) MONTH;
  RETURN (SELECT COUNT(*) FROM rental r JOIN inventory i USING(inventory_id)
          WHERE i.store_id=p_store AND r.rental_date >= d
            AND r.rental_date < d + INTERVAL 1 MONTH);
END$$
DELIMITER ;
SELECT store_id, SoLuot(store_id,2,2006) AS luot
FROM store ORDER BY luot DESC, store_id;`,
'Đối chiếu với Lab 02 câu 4. Tháng 12 phải kết thúc ở đầu tháng 1 năm sau.')
lab(3,'3','Khách giữ đĩa hơn 30 ngày',
'Viết thủ tục trả mỗi khách một lần nếu còn đĩa chưa trả và thời gian từ lúc thuê đã vượt 30 ngày.',
'Kiểm tra trên từng lượt, không cộng số ngày của nhiều lượt.|Dùng EXISTS để lấy một dòng mỗi khách. So sánh mốc thời gian trực tiếp để phân biệt đúng 30 ngày với hơn 30 ngày.',
`DELIMITER $$
CREATE PROCEDURE QuaHan30()
BEGIN
  SELECT c.customer_id, c.first_name, c.last_name
  FROM customer c WHERE EXISTS (
    SELECT 1 FROM rental r WHERE r.customer_id=c.customer_id
      AND r.return_date IS NULL
      AND r.rental_date < NOW() - INTERVAL 30 DAY
  );
END$$
DELIMITER ;
CALL QuaHan30();`,
'Đúng 30 ngày chưa đủ điều kiện. Với dữ liệu lịch sử, thay NOW() bằng một thời điểm thử cố định để kiểm tra biên. Đề tính từ lúc thuê, không cộng thêm rental_duration.')
lab(3,'4','Giảm giá n phim ít được thuê nhất',
'Viết thủ tục dùng cursor giảm p% rental_rate cho n phim ít lượt thuê nhất tháng trước. Tính cả phim có 0 lượt, ưu tiên film_id nhỏ khi hòa.',
'Lấy đầu tháng hiện tại làm cận trên. Dùng LEFT JOIN và đặt thời gian trong ON để không mất phim có 0 lượt.|Đếm rental_id, sắp tăng theo số lượt rồi theo mã. Khai báo biến, cursor, handler theo thứ tự.|Kiểm tra cờ hết ngay sau FETCH. Giảm giá với hệ số 1 − p/100 và làm tròn hai chữ số. Thử trong giao dịch có ROLLBACK.',
`DELIMITER $$
CREATE PROCEDURE GiamGia(IN n INT, IN p DECIMAL(5,2))
BEGIN
  DECLARE d DATE;
  DECLARE ma INT;
  DECLARE het BOOL DEFAULT FALSE;
  DECLARE cur CURSOR FOR
    SELECT f.film_id FROM film f
    LEFT JOIN inventory i ON i.film_id=f.film_id
    LEFT JOIN rental r ON r.inventory_id=i.inventory_id
      AND r.rental_date >= d - INTERVAL 1 MONTH AND r.rental_date < d
    GROUP BY f.film_id ORDER BY COUNT(r.rental_id), f.film_id LIMIT n;
  DECLARE CONTINUE HANDLER FOR NOT FOUND SET het=TRUE;
  IF n IS NULL OR n<1 OR p IS NULL OR p NOT BETWEEN 0 AND 100 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Sai tham so';
  END IF;
  SET d=LAST_DAY(CURRENT_DATE - INTERVAL 1 MONTH) + INTERVAL 1 DAY;
  OPEN cur;
  doc: LOOP
    FETCH cur INTO ma;
    IF het THEN LEAVE doc; END IF;
    UPDATE film SET rental_rate=ROUND(rental_rate*(1-p/100),2)
    WHERE film_id=ma;
  END LOOP;
  CLOSE cur;
END$$
DELIMITER ;
START TRANSACTION;
CALL GiamGia(3,10);
SELECT film_id,rental_rate FROM film ORDER BY film_id LIMIT 3;
ROLLBACK;`,
'Khi tháng trước không có lượt nào, ba mã nhỏ nhất được chọn. Nếu có dữ liệu tháng trước, dùng truy vấn của cursor để tìm đúng mã cần kiểm tra. Gọi nhiều lần sẽ giảm tiếp trên giá đã giảm.')
lab(4,'1','Ghi nhật ký thay đổi payment',
'Tạo payment_log lưu bản ghi mới của mỗi lần thêm hoặc sửa payment cùng loại thao tác và thời điểm thực hiện.',
'Dùng khóa riêng cho từng lần ghi nhật ký vì một payment_id có thể được sửa nhiều lần.|Tạo hai trigger AFTER. Lưu thời gian ghi log riêng với payment_date là thời gian thanh toán.',
`CREATE TABLE payment_log (
  log_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  action_name VARCHAR(6), logged_at DATETIME(6),
  payment_id INT, customer_id INT, staff_id INT, rental_id INT,
  amount DECIMAL(5,2), payment_date DATETIME, last_update TIMESTAMP NULL
);
CREATE TRIGGER pay_insert AFTER INSERT ON payment FOR EACH ROW
INSERT INTO payment_log VALUES
(NULL,'INSERT',NOW(6),NEW.payment_id,NEW.customer_id,NEW.staff_id,
 NEW.rental_id,NEW.amount,NEW.payment_date,NEW.last_update);

CREATE TRIGGER pay_update AFTER UPDATE ON payment FOR EACH ROW
INSERT INTO payment_log VALUES
(NULL,'UPDATE',NOW(6),NEW.payment_id,NEW.customer_id,NEW.staff_id,
 NEW.rental_id,NEW.amount,NEW.payment_date,NEW.last_update);

START TRANSACTION;
INSERT INTO payment(customer_id,staff_id,amount,payment_date)
VALUES(1,1,2.50,NOW());
SET @ma=LAST_INSERT_ID();
UPDATE payment SET amount=3 WHERE payment_id=@ma;
SELECT * FROM payment_log WHERE payment_id=@ma ORDER BY log_id;
ROLLBACK;`,
'Trước ROLLBACK phải thấy hai dòng của cùng mã, loại INSERT với 2,50 và UPDATE với 3,00. OLD chỉ dùng được trong UPDATE hoặc DELETE.')
lab(4,'2','Đồng bộ trạng thái đĩa khi thuê và trả',
'Thêm inventory.is_available. Khi tạo lượt thuê đang mở thì đánh dấu đĩa bận. Khi điền ngày trả thì đánh dấu sẵn sàng. Giả sử mỗi đĩa có tối đa một lượt mở và không đổi inventory_id của lượt thuê.',
'Khởi tạo từ lịch sử rental trước khi tạo trigger. Không được mặc định toàn bộ đĩa cũ đều còn trong kho.|Trong AFTER INSERT và AFTER UPDATE, cập nhật đúng bản sao bằng inventory_id. Chỉ xử lý UPDATE khi ngày trả thay đổi.',
`ALTER TABLE inventory ADD COLUMN is_available BOOLEAN NOT NULL DEFAULT TRUE;
UPDATE inventory i SET is_available=NOT EXISTS (
  SELECT 1 FROM rental r WHERE r.inventory_id=i.inventory_id
    AND r.return_date IS NULL
);
CREATE TRIGGER rental_add AFTER INSERT ON rental FOR EACH ROW
UPDATE inventory SET is_available=FALSE
WHERE inventory_id=NEW.inventory_id AND NEW.return_date IS NULL;

CREATE TRIGGER rental_return AFTER UPDATE ON rental FOR EACH ROW
UPDATE inventory SET is_available=(NEW.return_date IS NOT NULL)
WHERE inventory_id=NEW.inventory_id
  AND NOT (OLD.return_date <=> NEW.return_date);

SELECT COUNT(*) AS sai FROM inventory i
WHERE i.is_available <> (NOT EXISTS (
  SELECT 1 FROM rental r WHERE r.inventory_id=i.inventory_id
    AND r.return_date IS NULL
));`,
'Truy vấn đối chiếu phải cho 0. Khi thử thuê rồi trả một đĩa, cờ chuyển 1, 0, 1. Nếu cho phép xóa lượt hoặc chuyển sang đĩa khác, cần xử lý thêm các trường hợp đó.')
lab(4,'3','Thử cập nhật qua customer_list',
'Xem định nghĩa customer_list, đọc một khách rồi thử sửa address, phone và city. Giải thích phạm vi tác động.',
'Đọc SHOW CREATE VIEW để lần về bảng gốc. Trong Sakila chuẩn, address và phone cùng thuộc address, còn city thuộc city.|Thử từng bảng nguồn bằng một UPDATE riêng trong giao dịch trên bản sao. Không gộp cột thuộc hai bảng vào một UPDATE qua view.|Đổi tên thành phố tác động đến mọi địa chỉ dùng chung thành phố, khác với chuyển một khách sang nơi khác. Luôn hoàn tác sau khi thử.',
`SHOW CREATE VIEW customer_list;
SELECT * FROM customer_list WHERE ID=1;
START TRANSACTION;
UPDATE customer_list SET address='Lab Street', phone='012345'
WHERE ID=1;
SELECT address, phone FROM customer_list WHERE ID=1;
ROLLBACK;

START TRANSACTION;
UPDATE customer_list SET city='Lab City' WHERE ID=1;
SELECT city FROM customer_list WHERE ID=1;
ROLLBACK;`,
'Trên view chuẩn có quyền phù hợp, cả ba cột có thể sửa theo từng bảng nguồn. Cột name là biểu thức CONCAT nên không thể gán trực tiếp.')
lab(4,'4','Tạo actor_list kèm danh sách phim',
'Tạo view có một dòng mỗi diễn viên và một trường chứa các phim đã tham gia, sắp tên phim theo bảng chữ cái.',
'Đi từ actor qua film_actor tới film. Dùng LEFT JOIN để giữ diễn viên chưa tham gia phim.|GROUP_CONCAT ghép tiêu đề trong từng nhóm. Nhóm theo actor_id để không gộp hai người trùng tên.',
`CREATE VIEW actor_list AS
SELECT a.actor_id, a.first_name, a.last_name,
       GROUP_CONCAT(f.title ORDER BY f.title SEPARATOR ', ') AS films
FROM actor a LEFT JOIN film_actor fa ON fa.actor_id=a.actor_id
LEFT JOIN film f ON f.film_id=fa.film_id
GROUP BY a.actor_id, a.first_name, a.last_name;
SELECT * FROM actor_list ORDER BY actor_id LIMIT 5;
SELECT @@group_concat_max_len;`,
'Số dòng view phải bằng số diễn viên. Kiểm tra group_concat_max_len nếu danh sách dài bị cắt. Không thêm DISTINCT theo tiêu đề khi cần giữ phim khác mã trùng tên.')
lab(4,'5','Doanh thu theo từng khách hàng',
'Tham khảo sales_by_store và tạo sales_by_customer. Hiển thị mỗi khách cùng tổng tiền đã thanh toán, giảm dần theo doanh số.',
'Đơn vị cộng là một dòng payment. Nối trực tiếp tới customer, không qua film_actor vì một phim có nhiều diễn viên.|LEFT JOIN giữ khách chưa trả tiền. COALESCE đổi tổng rỗng thành 0. Đặt ORDER BY ở câu đọc view.',
`SHOW CREATE VIEW sales_by_store;
CREATE VIEW sales_by_customer AS
SELECT c.customer_id, c.first_name, c.last_name,
       COALESCE(SUM(p.amount),0) AS doanh_so
FROM customer c LEFT JOIN payment p ON p.customer_id=c.customer_id
GROUP BY c.customer_id, c.first_name, c.last_name;
SELECT * FROM sales_by_customer ORDER BY doanh_so DESC, customer_id;
SELECT SUM(doanh_so) FROM sales_by_customer;
SELECT SUM(amount) FROM payment;`,
'Tổng doanh số các khách phải bằng tổng payment.amount, trên Sakila mẫu là 67.406,56. Hai lần thanh toán cùng số tiền đều được tính, vì vậy không dùng SUM(DISTINCT amount).')
let labSection=0
function labPage(){
 const k=labSection
 const schema='<img src="sakila.png" alt="Sơ đồ Sakila với các nhóm khách hàng, phim và kho, giao dịch, view và thủ tục">'
 const body=k===0?`<div class="title"><h2>Sơ đồ cơ sở dữ liệu</h2><button id="zoomSchema" class="blue">${ico('expand',17)}Phóng to</button></div>
 <p>Chọn bảng theo đơn vị cần đếm. Một phim có thể có nhiều đĩa, mỗi đĩa có thể xuất hiện trong nhiều lượt thuê.</p>
 <div class="schema">${schema}</div>
 <h3>Chọn đường nối theo đề bài</h3>
 ${[
 ['Khách nào đang giữ phim nào?','customer → rental → inventory → film','Nối lần lượt theo customer_id, inventory_id và film_id. Chỉ giữ rental.return_date IS NULL.'],
 ['Phim thuộc thể loại nào, ai đóng?','category → film_category → film → film_actor → actor','Hai bảng trung gian lưu quan hệ nhiều–nhiều. Khi nối cả hai nhánh, mỗi diễn viên có thể lặp theo số thể loại.'],
 ['Khách đã thanh toán bao nhiêu?','customer → payment','Nối theo customer_id rồi cộng amount. Nối thêm rental theo rental_id khi cần thông tin của lần thuê.'],
 ['Khách sống ở đâu?','customer → address → city → country','Nối theo address_id, city_id và country_id. Số điện thoại nằm trên address, tên thành phố nằm trên city.'],
 ['Đĩa ở cửa hàng nào?','store → inventory → rental','Nối theo store_id rồi inventory_id. staff_id xác định nhân viên xử lý lượt thuê.']
 ].map(([q,path,why])=>`<details><summary>${q}${ico('down',16)}</summary><strong class="blue">${path}</strong><p>${why}</p></details>`).join('')}
 <dialog id="schemaModal"><div class="title"><strong>Sakila</strong><div class="tools"><button data-zoom="100">Vừa khung</button><button data-zoom="200">2×</button><button data-zoom="400">4×</button><button id="hideSchema" aria-label="Đóng">${ico('x')}</button></div></div><div class="schema">${schema}</div></dialog>`:
 `<strong class="blue">Lab 0${k}</strong><h2>${labs[k-1][1]}</h2><small>${labs[k-1][0]}.pdf</small>
 ${syntaxFirst([null,'config','labJoin','labRoutine','labView'][k])}
 <h3>${labs[k-1][2]}</h3><p>${labs[k-1][4]}</p>
 ${k===1?code('[mysqld]\nport=3307\n\n[client]\nport=3307','my.cnf / my.ini'):`<strong class="blue">${labs[k-1][3]}</strong>${code(['','','SELECT r.rental_id, i.inventory_id, i.store_id, f.title\nFROM rental r JOIN inventory i USING(inventory_id)\nJOIN film f USING(film_id) LIMIT 5;','SHOW PROCEDURE STATUS WHERE Db = DATABASE();\nSHOW FUNCTION STATUS WHERE Db = DATABASE();','SHOW TRIGGERS;\nSHOW CREATE VIEW customer_list;'][k])}`}
 <h3>Bài tự luận theo đề</h3>
 ${essays.map(([c,no,title,desc],i)=>c==='Lab 0'+k?`<div class="assignment"><strong>Câu ${no} · ${title}</strong><p>${esc(desc)}</p><button class="blue" data-solve="${i}">${ico('pen',17)}Làm bài và xem lời giải</button></div>`:'').join('')}
 <button class="secondary" data-lab="0">Xem sơ đồ Sakila</button>`
 main.innerHTML=hero('Lab <em>Sakila</em>','Thực hành MySQL','<p>4 bài thực hành · 16 bài tự luận có hướng dẫn và SQL mẫu</p>')+
 `<div class="layout"><aside class="panel side labmenu"><h2>${ico('layers')}Nội dung thực hành</h2>
 ${['Sơ đồ Sakila',...labs.map(l=>l[1])].map((t,i)=>`<button class="${i===k?'chosen':''}" data-lab="${i}"><span class="tile i${i}">${ico(['tree','database','search','code','table'][i])}</span><span><small>${i?'Lab 0'+i:'Tổng quan'}</small>${t}</span></button>`).join('')}</aside>
 <section id="labBody" class="panel task">${body}</section></div>`
}
