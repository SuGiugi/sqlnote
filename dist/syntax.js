// Mẫu khái quát từ slide và ví dụ trong từng mục. Dùng chung ở cả ba trang.
const syntaxCards = {
 'n0-0':[`SHOW DATABASES;
USE <tên CSDL>;
SHOW TABLES;`,
 'USE|Chọn tên trong kết quả SHOW DATABASES. SHOW TABLES liệt kê các bảng của CSDL đang chọn.'],
 'n0-1':[`mysql [-h <máy chủ>] [-P <cổng>] -u <tài khoản> -p [<CSDL>]`,
 '-h và -P|Chỉ định máy chủ và cổng kết nối. Chạy lệnh trong terminal.',
 '-u và -p|Điền tên tài khoản sau -u. Dùng -p để nhập mật khẩu khi được hỏi. Thêm tên CSDL để chọn ngay lúc kết nối.'],
 'n0-2':[`SELECT <các cột mô tả>
FROM information_schema.TABLES
[WHERE TABLE_SCHEMA = <tên CSDL>];
SHOW PROCESSLIST;`,
 'TABLE_SCHEMA|Dùng DATABASE() để lấy tên CSDL hiện tại hoặc điền tên trong dấu nháy đơn. Chọn TABLE_NAME để xem tên bảng, ENGINE để xem bộ máy lưu trữ.',
 'PROCESSLIST|Dùng khi cần xem các kết nối đang hoạt động.'],
 'n0-3':[`SHOW [GLOBAL | SESSION] VARIABLES [LIKE '<mẫu>'];
SELECT @@GLOBAL.<biến>, @@SESSION.<biến>;
SHOW STATUS [LIKE '<mẫu>'];`,
 'GLOBAL và SESSION|Chọn GLOBAL khi xem cấu hình chung, SESSION khi xem giá trị của kết nối hiện tại. Chỉ so sánh hai giá trị với biến có cả hai phạm vi.',
 'LIKE|Điền tên cụ thể hoặc dùng % thay cho chuỗi ký tự. Chọn STATUS để xem số liệu hoạt động.'],
 'n1-0':[`SHOW ENGINES;
CREATE TABLE <bảng> (<khai báo cột>, ...)
  ENGINE = <bộ máy lưu trữ>;`,
 'ENGINE|Kiểm tra danh sách được hỗ trợ trước khi chọn. Chọn InnoDB khi cần giao dịch và khóa ngoại.'],
 'n1-1':[`CREATE TABLE <bảng> (
  <cột> <kiểu> [NOT NULL] [DEFAULT <giá trị>],
  ...
  PRIMARY KEY (<cột khóa>, ...)
);`,
 'Kiểu và kích thước|INT cho số nguyên, DECIMAL(p,s) cho số chính xác có p chữ số với s chữ số sau dấu thập phân. CHAR(n) cho mã độ dài cố định, VARCHAR(n) cho chuỗi dài tối đa n ký tự.',
 'Thời gian và ràng buộc|DATE lưu ngày, DATETIME lưu cả giờ. NOT NULL bắt buộc có giá trị. DEFAULT cung cấp giá trị khi bỏ qua cột. PRIMARY KEY xác định duy nhất mỗi dòng.'],
 'n1-2':[`CREATE [UNIQUE | FULLTEXT | SPATIAL] INDEX <tên>
  [USING {BTREE | HASH}]
  ON <bảng> (<cột> [ASC | DESC], ...);
DROP INDEX <tên> ON <bảng>;
ALTER TABLE <bảng> ADD PRIMARY KEY (<cột>, ...);`,
 'Loại chỉ mục|Bỏ phần trước INDEX để tạo chỉ mục thường. UNIQUE kiểm soát trùng, FULLTEXT dùng cho văn bản, SPATIAL cho dữ liệu không gian.',
 'USING|Chọn BTREE khi tìm theo khoảng, HASH khi so bằng và bộ máy lưu trữ hỗ trợ. Slide 43 còn nêu RTREE cho dữ liệu không gian. Khả năng chọn thuật toán phụ thuộc loại chỉ mục và bộ máy lưu trữ.'],
 'n1-3':[`CREATE INDEX <tên> ON <bảng>
  (<cột đầu> [ASC | DESC], <cột tiếp>, ...);`,
 'Thứ tự cột|Đặt các cột thường được tra cứu cùng nhau theo thứ tự từ trái sang phải. Với (A,B,C), các tiền tố là (A), (A,B) và (A,B,C). ASC tăng dần, DESC giảm dần.'],
 'n1-4':[`CREATE USER <tài khoản> [IDENTIFIED BY '<mật khẩu>'];
GRANT <quyền>, ... ON <phạm vi> TO <tài khoản>
  [WITH GRANT OPTION];
SHOW GRANTS FOR <tài khoản>;
REVOKE <quyền>, ... ON <phạm vi> FROM <tài khoản>;`,
 'Tài khoản và phạm vi|Viết tài khoản dạng \'tên\'@\'máy\' bằng nháy đơn. Chọn CSDL.bảng cho một bảng, CSDL.* cho cả cơ sở dữ liệu hoặc *.* cho toàn máy chủ.',
 'Quyền|SELECT để đọc, INSERT để thêm, UPDATE để sửa, DELETE để xóa. Chỉ thêm WITH GRANT OPTION khi người nhận cần cấp tiếp quyền cho người khác.'],
 'n2-0':[`SELECT <cột>, ...
FROM <bảng 1> [AS <bí danh 1>]
  {JOIN | INNER JOIN | LEFT JOIN | RIGHT JOIN}
  <bảng 2> [AS <bí danh 2>] ON <điều kiện nối>
[WHERE <điều kiện lọc>];`,
 'Kiểu nối|JOIN hoặc INNER JOIN giữ các cặp khớp. LEFT JOIN giữ cả dòng không khớp bên trái, RIGHT JOIN giữ bên phải. Slide 4 minh họa FULL JOIN về mặt khái niệm. MySQL không hỗ trợ trực tiếp dạng đó.',
 'ON và WHERE|Đặt điều kiện ghép cặp trong ON. Dùng WHERE để lọc kết quả sau nối. Khi tự nối, đặt hai bí danh khác nhau cho cùng một bảng.'],
 'n2-1':[`SELECT <danh sách cột 1> FROM <bảng 1>
UNION [ALL]
SELECT <danh sách cột 2> FROM <bảng 2>
[ORDER BY <cột kết quả> [ASC | DESC]];`,
 'ALL|Thêm ALL để giữ dòng trùng. Bỏ ALL để loại dòng trùng trên toàn bộ các cột trả về.',
 'Danh sách cột|Hai bên phải có cùng số cột và kiểu tương thích theo vị trí. Dùng tên hoặc bí danh của SELECT đầu để sắp xếp kết quả chung.'],
 'n2-2':[`SELECT <cột> FROM <bảng>
WHERE <biểu thức> <so sánh> (<SELECT một giá trị>);

SELECT <cột> FROM <bảng>
WHERE <biểu thức> {IN | <so sánh> ANY | <so sánh> ALL}
  (<SELECT một cột>);

SELECT <cột> FROM <bảng ngoài>
WHERE [NOT] EXISTS (<SELECT có điều kiện liên kết>);`,
 'Một giá trị|Dùng =, <>, <, <=, > hoặc >= khi truy vấn con trả tối đa một dòng và một cột. Có thể đặt truy vấn con trả một giá trị ngay trong danh sách SELECT.',
 'Nhiều dòng|IN tìm giá trị bằng một phần tử. ANY cần ít nhất một giá trị thỏa phép so sánh. ALL yêu cầu mọi giá trị đều thỏa. EXISTS kiểm tra có dòng, NOT EXISTS kiểm tra không có dòng.'],
 'n2-3':[`SELECT <cột nhóm>, <hàm tổng hợp> AS <tên>
FROM <bảng>
[WHERE <điều kiện dòng>]
GROUP BY <cột nhóm>, ...
[HAVING <điều kiện nhóm>]
[ORDER BY <cột hoặc tên> [ASC | DESC]];`,
 'Hàm tổng hợp|COUNT(*) đếm dòng, COUNT(cột) đếm giá trị khác NULL. SUM tính tổng, AVG tính trung bình, MIN và MAX lấy hai cực trị.',
 'Lọc và nhóm|Chọn cột nhóm theo đối tượng cần thống kê. WHERE lọc trước khi gom nhóm, HAVING lọc sau khi tính tổng hợp.'],
 'n2-4':[`ALTER TABLE <bảng> ADD FULLTEXT (<cột>, ...);
SELECT <cột kết quả> FROM <bảng>
WHERE MATCH(<cột>, ...) AGAINST ('<cụm từ>'
  [IN NATURAL LANGUAGE MODE | IN BOOLEAN MODE]);`,
 'MATCH|Chọn đúng tập cột văn bản được lập chỉ mục FULLTEXT. Chỉ tạo chỉ mục nếu còn thiếu.',
 'AGAINST|Mặc định tìm theo ngôn ngữ tự nhiên. Chọn BOOLEAN MODE khi muốn dùng + để bắt buộc có từ hoặc - để loại từ.'],
 'n2-5':[`CREATE [OR REPLACE] VIEW <tên> [(<cột>, ...)] AS
  <truy vấn SELECT>;
SHOW CREATE VIEW <tên>;
ALTER VIEW <tên> AS <truy vấn SELECT>;
DROP VIEW [IF EXISTS] <tên>;`,
 'Tên cột|Bỏ danh sách cột để lấy tên từ SELECT. Nếu đặt lại tên thì cung cấp đủ tên theo thứ tự cột kết quả.',
 'Quản lý view|OR REPLACE thay định nghĩa nếu đã tồn tại. ALTER sửa view hiện có. IF EXISTS tránh lỗi do thiếu view khi xóa.'],
 'n3-0':[studyTopics.proc.at(-1),
 'DEFINER và tên|Bỏ DEFINER nếu không cần chỉ định tài khoản định nghĩa. Dùng cùng một tên khi CREATE và CALL. Giữ () khi không có tham số.',
 'Mỗi tham số|Viết [IN | OUT | INOUT] <tên> <kiểu>, phân cách bằng dấu phẩy. IN nhận đầu vào, OUT gửi kết quả ra, INOUT cần cả hai chiều. Xem slide 17–22.',
 'DELIMITER|Đổi dấu kết thúc thành $$ trước khi định nghĩa để dùng được dấu chấm phẩy trong thân. Đổi về dấu chấm phẩy trước khi gọi.'],
 'n3-1':[`BEGIN
  DECLARE <tên> [, <tên khác>] <kiểu> [DEFAULT <giá trị>];
  SET <tên> = <biểu thức>;
  SELECT <cột>, ... INTO <biến>, ...
    FROM <bảng> [WHERE <điều kiện>];
END;
SET @<biến phiên> = <giá trị>;
SELECT @@SESSION.<biến hệ thống>, @@GLOBAL.<biến hệ thống>;`,
 'Tên thường và @|DECLARE khai báo biến cục bộ ở đầu khối. DEFAULT đặt giá trị ban đầu. Dùng @ khi cần giữ giá trị sau CALL trong cùng phiên.',
 'SET và SELECT INTO|SET gán biểu thức. INTO nhận một dòng từ truy vấn. Ghép mỗi cột với một biến cùng vị trí và kiểu phù hợp.',
 '@@|Xem biến hệ thống của phiên bằng SESSION hoặc giá trị chung bằng GLOBAL. Phần này liên hệ với cấu hình ở chương 1.'],
 'n3-params':[`DELIMITER $$
CREATE PROCEDURE <tên>(
  [IN | OUT | INOUT] <tên tham số> <kiểu>, ...
)
BEGIN
  <các lệnh>;
END$$
DELIMITER ;
CALL <tên>(<đối số>, ...);`,
 'IN · mặc định|Chọn khi cần đọc đầu vào như mã khách. Truyền một giá trị hoặc biến khi gọi.',
 'OUT|Chọn khi chỉ cần gửi kết quả ra như số đơn. Truyền biến @ket_qua rồi đọc bằng SELECT @ket_qua sau CALL.',
 'INOUT|Chọn khi phải đọc và sửa chính giá trị truyền vào. Gán giá trị cho @x trước CALL. Thứ tự đối số phải khớp khai báo.'],
 'n3-if':[`IF <điều kiện 1> THEN
  <các lệnh 1>;
[ELSEIF <điều kiện tiếp> THEN
  <các lệnh tiếp>;] ...
[ELSE
  <các lệnh còn lại>;]
END IF;`,
 'Một hoặc hai nhánh|Bỏ cả hai phần tùy chọn khi chỉ xử lý lúc đúng. Thêm ELSE nếu cần xử lý cả lúc sai.',
 'Nhiều nhánh|Lặp ELSEIF cho từng điều kiện bổ sung. Xét từ trên xuống và chọn nhánh đúng đầu tiên. Với các ngưỡng >=, đặt ngưỡng cao trước.',
 'Lồng IF|Khi một nhánh cần quyết định tiếp, đặt một khối IF hoàn chỉnh trong nhánh đó. Mỗi IF có END IF riêng.'],
 'n3-2':[studyTopics.cases.at(-1)+`

SELECT CASE [<biểu thức>]
  WHEN <giá trị hoặc điều kiện> THEN <kết quả>
  [ELSE <kết quả khác>]
END [AS <tên cột>];`,
 'Dạng sử dụng|Hai dạng câu lệnh trong slide 29–33 chạy lệnh và kết thúc bằng END CASE. Dạng SELECT trong ví dụ vận dụng trả về một giá trị và kết thúc bằng END.',
 'CASE đơn|Đặt biểu thức sau CASE khi muốn so bằng với các giá trị cụ thể như tên nước. Mỗi WHEN ghi một giá trị.',
 'CASE điều kiện|Để trống sau CASE khi mỗi WHEN là một điều kiện như khoảng điểm. Có thể thêm nhiều WHEN. Nhánh đúng đầu tiên được thực hiện.',
 'ELSE|Đặt phương án dự phòng ở cuối. Với câu lệnh CASE, bỏ ELSE mà không có nhánh khớp sẽ gây lỗi.'],
 'n3-3':[`WHILE <điều kiện tiếp tục> DO
  <các lệnh>;
END WHILE;

REPEAT
  <các lệnh>;
UNTIL <điều kiện dừng> END REPEAT;

<nhãn>: LOOP
  <các lệnh>;
  IF <điều kiện dừng> THEN LEAVE <nhãn>; END IF;
  IF <điều kiện bỏ qua> THEN ITERATE <nhãn>; END IF;
  <xử lý còn lại>;
END LOOP;`,
 'WHILE hoặc REPEAT|Chọn WHILE nếu có thể không chạy lần nào. Chọn REPEAT nếu cần chạy trước rồi mới xét điều kiện dừng.',
 'LOOP|Đặt tên nhãn và dùng đúng tên đó khi LEAVE để thoát hoặc ITERATE để sang lượt mới. Có thể bỏ nhánh ITERATE. Cập nhật biến đếm trước khi bỏ qua lượt.'],
 'n3-4':[studyTopics.fn.at(-1),
 'Tham số|Viết tên và kiểu cho từng đầu vào, cách nhau bằng dấu phẩy. Giữ () cho hàm không đối số. Hàm trong slide 40 nhận đầu vào mà không ghi OUT hay INOUT.',
 'RETURNS và RETURN|Chọn kiểu kết quả sau RETURNS. Đặt giá trị hoặc biểu thức tương thích sau RETURN. Khi dùng hàm trong SELECT, truyền đủ đối số theo thứ tự.'],
 'n3-5':[`DECLARE <biến nhận> <kiểu>;
DECLARE <cờ> INT DEFAULT FALSE;
DECLARE <tên> CURSOR FOR <truy vấn SELECT>;
DECLARE CONTINUE HANDLER FOR NOT FOUND SET <cờ> = TRUE;
OPEN <tên>;
<nhãn>: LOOP
  FETCH [NEXT FROM] <tên> INTO <biến nhận>, ...;
  IF <cờ> THEN LEAVE <nhãn>; END IF;
  <xử lý dòng>;
END LOOP;
CLOSE <tên>;`,
 'Biến nhận|Khai báo đủ biến cho từng cột của SELECT, cùng thứ tự và kiểu tương thích. Khai báo biến trước con trỏ, handler sau con trỏ.',
 'FETCH và cờ|NEXT FROM có thể bỏ. NOT FOUND bật cờ khi không còn dòng. Xét cờ ngay sau FETCH rồi mới dùng dữ liệu.'],
 'n3-6':[studyTopics.handler.at(-1),
 'Hành động|CONTINUE tiếp tục sau lệnh gặp lỗi. EXIT thoát khỏi khối khai báo handler. Đặt khai báo sau biến và con trỏ, trước các lệnh thực thi.',
 'Điều kiện|Dùng mã lỗi cụ thể hoặc SQLSTATE gồm 5 ký tự khi biết lỗi. Dùng SQLWARNING cho nhóm 01, NOT FOUND cho 02, SQLEXCEPTION cho các nhóm ngoài 00, 01, 02.',
 'Lệnh xử lý|Gán cờ bằng SET nếu chỉ có một việc. Dùng BEGIN … END nếu cần nhiều lệnh.'],
 'n3-7':[studyTopics.trigger.at(-1)+`

SHOW TRIGGERS [{FROM | IN} <CSDL>] [LIKE '<mẫu>' | WHERE <điều kiện>];
DROP TRIGGER [IF EXISTS] [<CSDL>.]<tên>;`,
 'Thời điểm|BEFORE để kiểm tra hoặc điều chỉnh dữ liệu trước khi ghi. AFTER để xử lý sau khi dòng đã thay đổi.',
 'Sự kiện|INSERT đọc NEW, DELETE đọc OLD, UPDATE có cả hai. FOR EACH ROW chạy một lần cho mỗi dòng bị tác động.',
 'Thứ tự|Bỏ qua nếu không cần ấn định. FOLLOWS chạy sau, PRECEDES chạy trước trigger được chỉ tên trên cùng bảng, cùng thời điểm và sự kiện.'],
 'n3-8':[`CREATE EVENT [IF NOT EXISTS] <tên>
ON SCHEDULE <lịch>
DO <lệnh hoặc khối BEGIN … END>;

AT <mốc> [+ INTERVAL <khoảng>] ...
EVERY <khoảng>
  [STARTS <mốc> [+ INTERVAL <khoảng>] ...]
  [ENDS <mốc> [+ INTERVAL <khoảng>] ...]

ALTER EVENT <tên> [ON SCHEDULE <lịch>]
  [RENAME TO <tên mới>] [DO <lệnh>];
SHOW EVENTS [{FROM | IN} <CSDL>] [LIKE '<mẫu>' | WHERE <điều kiện>];
SHOW CREATE EVENT <tên>;
DROP EVENT [IF EXISTS] <tên>;`,
 'Lịch|Thay <lịch> bằng một trong hai dạng AT hoặc EVERY bên dưới mẫu CREATE. AT chạy một lần. EVERY lặp theo chu kỳ. STARTS và ENDS giới hạn thời gian lặp.',
 'Mốc và khoảng|Mốc là CURRENT_TIMESTAMP hoặc ngày giờ cụ thể. Khoảng gồm số lượng và đơn vị như 2 HOUR. Có thể dùng YEAR, QUARTER, MONTH, WEEK, DAY, HOUR, MINUTE hoặc SECOND.',
 'Đơn vị ghép ở slide 76|YEAR_MONTH, DAY_HOUR, DAY_MINUTE, DAY_SECOND, HOUR_MINUTE, HOUR_SECOND và MINUTE_SECOND.',
 'Tác vụ|DO nhận một lệnh, CALL hoặc một khối lệnh. IF NOT EXISTS tránh tạo trùng tên. Kiểm tra event_scheduler khi lịch không chạy.'],
 'n4-0':[studyTopics.txn.at(-1),
 'Quyền truy cập|READ WRITE cho phép đọc và ghi, READ ONLY dành cho giao dịch chỉ đọc. Bỏ tùy chọn để dùng thiết lập hiện tại.',
 'Kết thúc|COMMIT khi tất cả bước thành công. ROLLBACK khi cần hủy toàn bộ thay đổi chưa cam kết. Xem cú pháp ở slide 32.'],
 'n4-1':[`START TRANSACTION;
SELECT <cột> FROM <bảng> WHERE <điều kiện>;
UPDATE <bảng> SET <cột> = <giá trị> WHERE <điều kiện>;
{COMMIT | ROLLBACK};`,
 'Hai phiên|Tách thao tác ra hai kết nối để theo dõi thứ tự đọc và ghi. Chọn cùng khóa để so giá trị một dòng hoặc cùng điều kiện để so tập dòng.',
 'Mốc so sánh|Ghi lại lần đọc diễn ra trước hay sau khi phiên ghi kết thúc. Phân biệt ghi đè với đọc lại thấy thay đổi.'],
 'n4-2':[studyTopics.level.at(-1),
 'Phạm vi|Bỏ GLOBAL và SESSION để áp dụng cho giao dịch kế tiếp. SESSION đặt cho các giao dịch sau của kết nối hiện tại. GLOBAL đặt mặc định chung cho các kết nối mới.',
 'Mức cô lập|READ UNCOMMITTED cho phép đọc bẩn. READ COMMITTED ngăn đọc bẩn. REPEATABLE READ bảo đảm đọc lặp lại. SERIALIZABLE yêu cầu kết quả tương đương tuần tự.',
 'Chế độ truy cập|Chọn READ ONLY khi chỉ đọc hoặc READ WRITE khi có cập nhật. Đặt trước khi bắt đầu giao dịch.'],
 'n4-3':[`rᵢ(X)   wᵢ(X)   rⱼ(Y)   wⱼ(Y)`,
 'Chỉ số và dữ liệu|i, j xác định giao dịch. X, Y là mục dữ liệu. Dùng r khi đọc và w khi ghi. Đọc từ trái sang phải và giữ thứ tự nội bộ từng giao dịch.'],
 'n4-4':[`DECLARE EXIT HANDLER FOR SQLEXCEPTION
BEGIN
  ROLLBACK;
  <xử lý lỗi>;
END;
START TRANSACTION [READ WRITE | READ ONLY];
<các lệnh>;
COMMIT;`,
 'Trong thủ tục|Đặt handler sau khai báo biến và con trỏ, trước START TRANSACTION. Chọn EXIT để thoát khối khi gặp ngoại lệ.',
 'Kết quả|Chỉ COMMIT khi toàn bộ các bước thành công. Trong nhánh lỗi, ROLLBACK hủy những thay đổi của giao dịch.'],
 'n4-5':[`SET autocommit = {0 | 1};
START TRANSACTION;
<lệnh trước mốc>;
SAVEPOINT <tên mốc>;
<lệnh sau mốc>;
ROLLBACK TO SAVEPOINT <tên mốc>;
{COMMIT | ROLLBACK};`,
 'autocommit|0 tắt và 1 bật tự động cam kết trong phiên. Có thể dùng START TRANSACTION để gom nhiều lệnh khi autocommit đang bật.',
 'Mốc|Đặt ngay trước phần có thể cần hủy. Chỉ dùng ROLLBACK TO khi cần quay lại mốc đó. Giao dịch vẫn mở cho đến COMMIT hoặc ROLLBACK.'],
 'n4-6':[studyTopics.lock.at(-1),
 'READ hay WRITE|READ vẫn cho phiên khác đọc nhưng chặn ghi. WRITE dành quyền đọc và ghi cho phiên đang giữ khóa.',
 'Nhiều bảng|Liệt kê từng tên bảng kèm loại khóa, phân cách bằng dấu phẩy. Chạy UNLOCK TABLES sau khi hoàn tất.'],
 'n5-0':[`SELECT [DISTINCT] <các cột>
FROM <nguồn dữ liệu>
[WHERE <điều kiện>];`,
 'Dữ liệu vào và ra|FROM xác định bảng cần đọc. WHERE lọc dòng. SELECT chọn cột đầu ra. Thêm DISTINCT nếu cần loại các dòng kết quả trùng nhau.'],
 'n5-1':[`π[danh sách cột](σ[điều kiện](R))`,
 'σ và π|Thay R bằng quan hệ đầu vào. Dùng σ để giữ dòng đúng điều kiện WHERE, π để giữ cột cần xuất. Đọc từ trong ra ngoài.'],
 'n5-2':[`σ[điều kiện nối](R × S) ≡ R ⋈[điều kiện nối] S`,
 'Điều kiện nối|Chọn các cột liên hệ R với S. Phép × ghép mọi cặp. Phép ⋈ chỉ giữ cặp thỏa điều kiện. Khi đổi thứ tự nối trong, giữ đủ điều kiện.'],
 'n5-3':[`SELECT <cột kết quả>
FROM <bảng R> AS r JOIN <bảng S> AS s
  ON <điều kiện nối>
[WHERE <lọc trên r> AND <lọc trên s>];`,
 'Từ truy vấn sang cây|Đặt các bảng ở lá. Đẩy điều kiện chỉ dùng một bảng xuống nhánh đó. Giữ cột dùng cho ON và WHERE cho đến khi hoàn thành phép tương ứng.',
 'Cột kết quả|Đặt phép chiếu cuối cùng ở gốc cây để trả đúng danh sách SELECT.'],
 'n5-4':[`EXPLAIN <truy vấn SELECT>;`,
 'Kế hoạch thực hiện|Đặt EXPLAIN trước SELECT như trong ví dụ vận dụng. So sánh cách truy cập mỗi bảng, thứ tự nối và số dòng dự kiến.',
 'Chi phí|Xét chi phí đọc, ghi và xử lý theo cùng đơn vị. Giữ cố định yêu cầu đầu ra khi so sánh các phương án.'],
 'labJoin':[`SELECT <cột>, ...
FROM <bảng 1> [AS <bí danh>]
JOIN <bảng 2> [AS <bí danh>] USING (<cột chung>, ...)
[LIMIT <số dòng>];`,
 'USING|Chọn khi cột nối có cùng tên ở cả hai bảng. Khi tên khác nhau, dùng ON và ghi rõ cột ở mỗi bên.',
 'LIMIT|Giới hạn số dòng trả về khi kiểm tra nhanh dữ liệu.'],
 'labRoutine':[`SHOW PROCEDURE STATUS [WHERE Db = <CSDL>];
SHOW FUNCTION STATUS [WHERE Db = <CSDL>];`,
 'Loại đối tượng|Chọn PROCEDURE để tra thủ tục hoặc FUNCTION để tra hàm. Dùng DATABASE() cho CSDL hiện tại hoặc tên CSDL trong nháy đơn.'],
 'labView':[`SHOW TRIGGERS [{FROM | IN} <CSDL>];
SHOW CREATE VIEW <tên view>;`,
 'Đối tượng|Chọn CSDL để liệt kê trigger. Điền tên view cần kiểm tra để đọc lại định nghĩa SELECT.'],
 'config':[`[mysqld]
port=<cổng máy chủ>

[client]
port=<cổng kết nối>`,'Cổng|Dùng cùng số cổng cho máy chủ và ứng dụng khách kết nối trực tiếp. Hai tên trong ngoặc vuông là tên nhóm cấu hình.'],
 'exists':[`SELECT <cột> FROM <bảng ngoài>
WHERE [NOT] EXISTS (
  SELECT 1 FROM <bảng trong>
  WHERE <điều kiện liên kết>
);`,'EXISTS|Chọn EXISTS để giữ dòng có ít nhất một kết quả liên quan. Thêm NOT khi cần tìm dòng chưa có kết quả tương ứng.'],
 'limit':[`SELECT <cột> FROM <bảng>
ORDER BY <tiêu chí> [ASC | DESC]
LIMIT <số dòng>;`,'Xếp hạng|Chọn DESC để lấy giá trị cao nhất trước hoặc ASC để lấy thấp nhất. LIMIT giới hạn số dòng sau khi xếp hạng.']
}
const symbolCards=new Set(['n4-3','n5-1','n5-2'])
function syntaxFirst(id){
 const [sample,...rows]=syntaxCards[id]
 const symbolic=symbolCards.has(id)
 const label=symbolic?'Mẫu ký hiệu':id==='config'?'Mẫu cấu hình':'Mẫu cú pháp'
 const legend=symbolic||id==='config'?'':'<small>Thay &lt;…&gt; bằng nội dung của bài. [ ] là phần tùy chọn, { } nhóm các phương án, | nghĩa là chọn một, … chỉ phần có thể lặp.</small>'
 return `<section class="syntax-first" data-syntax="${id}">
 ${code(sample,label)}${legend}
 <h3>${symbolic?'Cách đọc ký hiệu':'Cách chọn tham số và tùy chọn'}</h3>
 <dl>${rows.map(row=>{
  const [name,body]=row.split('|')
  return `<div><dt>${esc(name)}</dt><dd>${esc(body)}</dd></div>`
 }).join('')}</dl></section>`
}
const essaySyntax='n3-params n3-4 n3-5 n3-7 n3-4 n3-8 n4-4 n2-3 n3-8 n4-3 n5-2 n5-3 n5-3 n3-params n3-3 n3-2 n3-6 n3-7 n4-4 n4-3 n4-5 n4-2 n2-0 n2-1 n5-4 config n1-4 n2-0 n2-4 limit n2-3 exists n3-0 n3-4 exists n3-5 n3-7 n3-7 n2-5 n2-5 n2-5'.split(' ')
const quizSyntax={proc:'n3-0',param:'n3-params',local:'n3-1',sum:'n2-3',branch:'n3-if',cases:'n3-2',loops:'n3-3',fn:'n3-4',cursor:'n3-5',handler:'n3-6',trigger:'n3-7',event:'n3-8',acid:'n4-0',level:'n4-2',save:'n4-5',lock:'n4-6',txn:'n4-0',date:'n3-8',union:'n2-1',join:'n2-0'}

