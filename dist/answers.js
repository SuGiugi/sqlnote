// Mỗi chủ đề dùng chung cho đề cương, đáp án và lời giải mẫu.
const studyTopics = {
 proc: ['Thủ tục · Procedure|Nhóm lệnh lưu trong hệ quản trị cơ sở dữ liệu (DBMS). Ứng dụng gọi lại bằng CALL và truyền đối số theo thứ tự.',
 'DELIMITER|Dấu kết thúc lệnh mà chương trình khách nhận biết. Đổi sang $$ để giữ các dấu ; trong thân thủ tục, rồi đổi lại sau END.',
 `DELIMITER $$
CREATE [DEFINER = <người dùng>] PROCEDURE <tên>([<tham số>, ...])
BEGIN
  <các lệnh SQL>;
END$$
DELIMITER ;
CALL <tên>([<đối số>, ...]);`],
 param:['IN · OUT · INOUT|IN nhận giá trị vào. OUT trả kết quả cho nơi gọi. INOUT đọc giá trị ban đầu rồi trả lại giá trị đã sửa.',
 'Biến @x|Biến do người dùng đặt trong phiên kết nối. Dùng SET trước CALL nếu cần giá trị đầu vào và SELECT sau CALL để đọc kết quả.',
 `DELIMITER $$
CREATE PROCEDURE swap(INOUT a INT, INOUT b INT)
BEGIN
  DECLARE x INT DEFAULT a;
  SET a = b;
  SET b = x;
END$$
DELIMITER ;
SET @a = 10, @b = 20;
CALL swap(@a, @b);
SELECT @a, @b;`],
 local:['Biến cục bộ|DECLARE tạo biến dùng từ chỗ khai báo đến END của khối. Trong khối con, tên trùng sẽ chỉ biến bên trong. Ra khỏi khối con, tên đó lại chỉ biến ngoài.',
 'DEFAULT · SET · INTO|DEFAULT đặt giá trị ban đầu. SET gán biểu thức. SELECT … INTO đưa từng cột kết quả vào biến tương ứng.',
 `BEGIN
  DECLARE <biến> [, <biến khác>] <kiểu> [DEFAULT <giá trị>];
  SET <biến> = <biểu thức>;
  SELECT <cột> INTO <biến> FROM <bảng> WHERE <điều kiện>;
END`],
 sum:['WHERE · SUM · COUNT|WHERE lọc dòng trước khi tính. SUM cộng các giá trị, COUNT(*) đếm dòng. Tên ngắn b sau tên bảng là bí danh để viết b.Tien.',
 'COALESCE|Trả giá trị đầu tiên khác NULL. Khi không có dòng phù hợp, SUM trả NULL nên dùng 0 làm giá trị thay thế.',
 `SELECT COALESCE(SUM(b.Tien), 0) INTO p_tong
FROM BanHang b
WHERE b.MaNV = p_ma;`],
 branch:['IF · ELSEIF · ELSE|Xét điều kiện từ trên xuống và dừng ở nhánh đúng đầu tiên. ELSE xử lý phần còn lại. Nên thử ngay tại mỗi ngưỡng để kiểm tra dấu > và >=.',
 `IF <điều kiện> THEN
  <lệnh>;
[ELSEIF <điều kiện khác> THEN
  <lệnh khác>;]
[ELSE
  <lệnh mặc định>;]
END IF;`],
 cases:['CASE · WHEN · THEN|CASE đơn so sánh một giá trị với từng WHEN. CASE điều kiện xét từng mệnh đề đúng sai. THEN chứa lệnh của nhánh được chọn đầu tiên.',
 'END CASE|Kết thúc câu lệnh CASE trong khối thủ tục. Biểu thức CASE dùng để trả một giá trị trong SELECT kết thúc bằng END.',
 `CASE <giá trị>
  WHEN <giá trị 1> THEN <lệnh 1>;
  WHEN <giá trị 2> THEN <lệnh 2>;
  [ELSE <lệnh khác>;]
END CASE;

CASE
  WHEN <điều kiện 1> THEN <lệnh 1>;
  WHEN <điều kiện 2> THEN <lệnh 2>;
  [ELSE <lệnh khác>;]
END CASE;`],
 loops:['WHILE · REPEAT|WHILE kiểm tra trước và lặp khi đúng. REPEAT chạy thân ít nhất một lần rồi dừng khi UNTIL đúng.',
 'LOOP · ITERATE · LEAVE|LOOP lặp vô điều kiện. ITERATE bỏ phần còn lại của lượt hiện tại và bắt đầu lượt mới ở nhãn đã chỉ định. LEAVE thoát khỏi vòng có nhãn đó.',
 `WHILE <điều kiện lặp> DO
  <lệnh>;
END WHILE;

REPEAT
  <lệnh>;
UNTIL <điều kiện dừng> END REPEAT;

doc: LOOP
  <cập nhật biến>;
  IF <điều kiện dừng> THEN LEAVE doc; END IF;
  IF <điều kiện bỏ qua> THEN ITERATE doc; END IF;
  <xử lý>;
END LOOP doc;`],
 fn:['Hàm · FUNCTION|Nhận đối số và trả một giá trị có thể dùng trong biểu thức. RETURNS khai báo kiểu kết quả. RETURN kết thúc hàm và trả giá trị cụ thể.',
 `DELIMITER $$
CREATE FUNCTION <tên>([<tham số> <kiểu>, ...])
RETURNS <kiểu kết quả>
BEGIN
  <các lệnh>;
  RETURN <biểu thức>;
END$$
DELIMITER ;
SELECT <tên>([<đối số>, ...]);`],
 avg:['ĐTB · STC|Điểm trung bình có trọng số dùng số tín chỉ của mỗi môn làm trọng số. Môn nhiều tín chỉ ảnh hưởng nhiều hơn tới kết quả.',
 `ĐTB = Σ(điểm môn × STC môn) / Σ(STC môn)
Σ là tổng trên các môn được tính điểm.`],
 cursor:['Con trỏ · Cursor|Duyệt lần lượt kết quả SELECT. OPEN mở tập kết quả, FETCH lấy một dòng vào các biến theo đúng thứ tự cột, CLOSE đóng con trỏ.',
 'NOT FOUND · done|Khi FETCH không còn dòng, bộ xử lý đặt cờ done. Kiểm tra cờ trước khi dùng biến để tránh xử lý lại dòng cuối.',
 `BEGIN
  DECLARE done INT DEFAULT FALSE;
  DECLARE v INT;
  DECLARE c CURSOR FOR SELECT id FROM t1;
  DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = TRUE;
  OPEN c;
  doc: LOOP
    FETCH c INTO v;
    IF done THEN LEAVE doc; END IF;
    SELECT v;
  END LOOP doc;
  CLOSE c;
END`],
 handler:['HANDLER|Bộ xử lý được gọi khi gặp điều kiện đã khai báo. CONTINUE tiếp tục sau câu gây lỗi, EXIT thoát khối BEGIN … END chứa khai báo.',
 'SQLSTATE|Mã trạng thái gồm 5 ký tự. Hai ký tự đầu cho biết nhóm. 00 là thành công, 01 là cảnh báo (SQLWARNING), 02 là không có dữ liệu (NOT FOUND), các nhóm còn lại thuộc SQLEXCEPTION.',
 `DECLARE {CONTINUE | EXIT} HANDLER FOR
  {<mã lỗi> | SQLSTATE [VALUE] '<mã 5 ký tự>'
   | SQLWARNING | NOT FOUND | SQLEXCEPTION}
  <lệnh xử lý>;`],
 trigger:['Trigger · FOR EACH ROW|Đoạn lệnh tự chạy cho từng dòng bị tác động. BEFORE chạy trước khi thay đổi dòng, AFTER chạy sau đó. PRECEDES và FOLLOWS quy định chạy trước hoặc sau trigger cùng loại được nêu tên.',
 'OLD · NEW|OLD là dòng trước thay đổi, NEW là dòng sau thay đổi. INSERT chỉ có NEW, DELETE chỉ có OLD, UPDATE có cả hai. Có thể gán NEW trong BEFORE INSERT hoặc BEFORE UPDATE.',
 `DELIMITER $$
CREATE TRIGGER <tên> {BEFORE | AFTER}
{INSERT | UPDATE | DELETE} ON <bảng>
FOR EACH ROW [{FOLLOWS | PRECEDES} <trigger khác>]
BEGIN
  <các lệnh>;
END$$
DELIMITER ;`],
 event:['Event · ON SCHEDULE|Tác vụ chạy theo lịch. AT chỉ một thời điểm, EVERY chỉ chu kỳ. INTERVAL là khoảng thời gian cộng vào mốc ban đầu. DO chỉ việc cần làm.',
 `CREATE EVENT [IF NOT EXISTS] <tên>
ON SCHEDULE AT <thời điểm> [+ INTERVAL <số> <đơn vị>]
DO <lệnh>;

CREATE EVENT [IF NOT EXISTS] <tên>
ON SCHEDULE EVERY <số> <đơn vị>
[STARTS <bắt đầu>] [ENDS <kết thúc>]
DO <lệnh>;`],
 acid:['ACID · Bốn tính chất giao dịch|Atomicity (nguyên tử) yêu cầu hoàn tất toàn bộ hoặc hủy toàn bộ. Consistency (nhất quán) yêu cầu giữ các ràng buộc dữ liệu sau giao dịch.',
 'Isolation · Durability|Cô lập giới hạn ảnh hưởng giữa các giao dịch chạy đồng thời. Bền vững bảo đảm kết quả đã cam kết vẫn còn sau sự cố.',
 `START TRANSACTION [READ WRITE | READ ONLY];
<các lệnh SQL>;
COMMIT;
-- Nếu cần hủy trước khi cam kết, dùng ROLLBACK thay COMMIT.`],
 reads:['Dirty read · Đọc bẩn|Đọc dữ liệu giao dịch khác chưa cam kết. Nếu bên ghi ROLLBACK, giá trị vừa đọc bị hủy.',
 'Non-repeatable read · Phantom read|Đọc không lặp lại là đọc lại cùng dòng nhưng thấy giá trị khác. Đọc ma là chạy lại cùng điều kiện nhưng tập dòng thỏa điều kiện thay đổi.',
 `READ UNCOMMITTED → có thể đọc dữ liệu chưa cam kết
READ COMMITTED → ngăn đọc bẩn
REPEATABLE READ → thêm bảo đảm đọc lặp lại
SERIALIZABLE → kết quả tương đương thực hiện tuần tự`],
 level:['Mức cô lập · Isolation level|Quy định các thay đổi mà mỗi giao dịch có thể thấy. SESSION đặt cho các giao dịch tiếp theo của kết nối hiện tại. GLOBAL đặt mặc định chung. Bỏ cả hai để chỉ đặt cho giao dịch kế tiếp.',
 `SET [GLOBAL | SESSION] TRANSACTION ISOLATION LEVEL
  {READ UNCOMMITTED | READ COMMITTED | REPEATABLE READ | SERIALIZABLE};
SET [GLOBAL | SESSION] TRANSACTION {READ ONLY | READ WRITE};`],
 rw:['Read · Write|Read(X,t) chép X vào biến riêng t. Thay đổi t chỉ tác động bản sao cho tới khi Write(X,t) ghi lại vào X.',
 'Mất cập nhật|Hai giao dịch cùng tính từ giá trị cũ. Lần ghi sau đè lên lần ghi trước, làm mất tác dụng của một lần cập nhật.',
 `rᵢ(X) = giao dịch Tᵢ đọc X
wᵢ(X) = giao dịch Tᵢ ghi X
Đọc lịch từ trái sang phải, ghi riêng giá trị từng biến và X.`],
 graph:['Lịch · Xung đột|Lịch là thứ tự xen kẽ thao tác của các giao dịch. Hai thao tác xung đột nếu thuộc hai giao dịch khác nhau, cùng truy cập một mục dữ liệu và có ít nhất một thao tác ghi.',
 'Đồ thị ưu tiên|Mỗi đỉnh là một giao dịch. Cạnh T₁ → T₂ buộc T₁ đứng trước T₂ trong lịch tuần tự tương đương theo xung đột.',
 `r₁(X) … w₂(X)  → T₁ trước T₂
w₁(X) … r₂(X)  → T₁ trước T₂
w₁(X) … w₂(X)  → T₁ trước T₂
r₁(X) … r₂(X)  → không tạo cạnh
Có chu trình → không có thứ tự tuần tự thỏa mọi cạnh.`],
 save:['SAVEPOINT · Mốc hoàn tác|Đặt tên cho một thời điểm trong giao dịch. ROLLBACK TO chỉ hủy phần sau mốc. Giao dịch vẫn mở để tiếp tục xử lý hoặc COMMIT.',
 `START TRANSACTION;
<phần cần giữ>;
SAVEPOINT <tên>;
<phần cần thử>;
ROLLBACK TO SAVEPOINT <tên>;
COMMIT;`],
 lock:['Khóa bảng · LOCK TABLES|Với READ, phiên khác vẫn đọc được nhưng phải chờ để ghi. Với WRITE, phiên giữ khóa có thể đọc và ghi, phiên khác phải chờ cả khi đọc.',
 'UNLOCK TABLES|Giải phóng khóa để các kết nối khác tiếp tục truy cập. Khóa bảng kiểm soát việc truy cập đồng thời trên bảng như MyISAM.',
 `LOCK TABLES <bảng> {READ | WRITE} [, <bảng khác> {READ | WRITE}];
UNLOCK TABLES;`],
 bill:['Đơn giá lũy tiến|Chia sản lượng từng tháng thành từng phần theo ngưỡng. Chỉ phần vượt ngưỡng mới chịu mức giá cao hơn. Khi sang tháng mới, tính lại từ bậc đầu.',
 `Bậc 1 = tối đa 50 số đầu × 1.500
Bậc 2 = tối đa 50 số tiếp × 1.800
Bậc 3 = số vượt 100 × 2.000
Tiền tháng = tổng tiền từng bậc`],
 date:['Khoảng nửa mở|DATETIME lưu cả ngày và giờ. Lấy từ đầu tháng đến trước đầu tháng sau để bao trọn ngày cuối mà không đếm trùng mốc chuyển tháng.',
 `WHERE NgayBan >= '2028-02-01'
  AND NgayBan <  '2028-03-01'`],
 parse:['Scan · Parse · Validate|Scan tách văn bản thành các đơn vị như từ khóa và tên bảng. Parse kiểm tra cách ghép chúng theo cú pháp. Validate đối chiếu tên bảng và cột với lược đồ.',
 'Tối ưu · Sinh mã · Thực thi|Bộ tối ưu chọn kế hoạch, bước sinh mã tạo các thao tác thực hiện và bộ thực thi chạy chúng để trả kết quả.',
 `SQL → Scan → Parse → Validate
    → Tối ưu → Sinh mã → Thực thi → Kết quả`],
 proj:['Phép chiếu π · Phép chọn σ|Chiếu giữ các cột cần dùng. Chọn giữ các dòng thỏa điều kiện. Đọc cây từ bảng ở lá lên gốc, hoặc đọc biểu thức từ trong ra ngoài.',
 `π[Ten](σ[DTB ≥ 8](SV))
SELECT Ten FROM SV WHERE DTB >= 8;

π[A](π[A,B](R)) = π[A](R)`],
 filter:['Vị từ · Predicate|Điều kiện dùng để xét từng dòng. AND đòi hỏi cả hai điều kiện đúng nên có thể lọc nối tiếp. OR chỉ cần một điều kiện đúng.',
 `σ[p AND q](R) = σ[p](σ[q](R))
NOT (p AND q) = (NOT p) OR (NOT q)
NOT (p OR q) = (NOT p) AND (NOT q)`],
 join:['Tích Đề-các × · Nối trong ⋈|Tích ghép mỗi dòng bên trái với mọi dòng bên phải. INNER JOIN chỉ giữ cặp thỏa điều kiện ON. Phải giữ các cột dùng để nối cho đến khi nối xong.',
 'Đẩy phép chọn|Lọc sớm trên từng bảng giúp giảm số dòng tham gia nối. Điều kiện cần cột từ cả hai bảng chỉ xét được khi đã có đủ cột.',
 `σ[R.C = S.C](R × S) = R ⋈[R.C = S.C] S
SELECT * FROM R INNER JOIN S ON R.C = S.C;

σ[p(R)](R ⋈ S) = σ[p(R)](R) ⋈ S`],
 union:['Hợp ∪ · UNION|Gộp hai kết quả có cấu trúc tương thích và loại dòng trùng. Nếu cùng điều kiện áp dụng được cho cả hai nhánh, có thể lọc mỗi nhánh trước khi hợp.',
 `σ[p](R ∪ S) = σ[p](R) ∪ σ[p](S)
SELECT A FROM R WHERE <p>
UNION
SELECT A FROM S WHERE <p>;`],
 cost:['I/O · CPU|I/O là thao tác đọc và ghi dữ liệu. CPU là bộ xử lý thực hiện so sánh, tính toán và các thao tác khác. Cần quy về cùng đơn vị trước khi cộng chi phí.',
 `Chi phí I/O = số khối đọc × giá đọc + số khối ghi × giá ghi
Dung lượng dữ liệu = số dòng × số byte mỗi dòng`],
 plan:['Kế hoạch logic · Vật lý|Logic mô tả cần chọn, chiếu hay nối dữ liệu nào. Vật lý chỉ cách thực hiện từng phép, chẳng hạn quét tất cả các dòng hoặc dùng chỉ mục để tìm dòng.',
 `Khi các lựa chọn độc lập và đều hợp lệ
Số kế hoạch = số cách đọc R × số cách đọc S × số cách nối`],
 txn:['COMMIT · ROLLBACK|COMMIT xác nhận các thay đổi của giao dịch. ROLLBACK hủy phần chưa cam kết. Với InnoDB, khi bật autocommit và không mở giao dịch tường minh, từng lệnh thành công được cam kết riêng.',
 `START TRANSACTION;
<các lệnh SQL>;
{COMMIT | ROLLBACK};`]
}
// Mã câu cố định, độc lập với thứ tự lọc và hiển thị.
const questionTopics = {
 proc:[0,1,2,42],local:[3,44,45],param:[4,5,46,47],sum:[43],
 branch:[6],cases:[7,48],loops:[8,9,49,50],fn:[10,51],avg:[11],
 cursor:[12,13,52,53],handler:[14,54,55,71],trigger:[15,16,56,57,58],event:[17,59],
 acid:[18,19,61,62],rw:[20,63],reads:[21,22,23,24,65,66],level:[30,74],
 bill:[25,67],date:[68],graph:[26,27,69,70],txn:[28,60,64],save:[29,72,73],lock:[31,75],
 parse:[32,33,78],filter:[34,81,84],proj:[35,77,80],join:[36,37,38,39,79,82,83,86],
 cost:[40,76,87,88],plan:[41,89],union:[85]
}
const topicById=Object.fromEntries(Object.entries(questionTopics).flatMap(([k,ids])=>ids.map(id=>[id,k])))
const extraTerms={
 2:'IN p_ma INT|IN nhận dữ liệu từ nơi gọi, p_ma là tên tham số và INT là kiểu số nguyên. Khi gọi chỉ cần truyền giá trị 12.',
 4:'COUNT(*)|Đếm số dòng sinh viên khớp mã lớp. SELECT COUNT(*) INTO p_dem đưa kết quả vào tham số OUT.',
 12:'Thứ tự khai báo|Đặt biến và điều kiện trước con trỏ, sau đó khai báo bộ xử lý lỗi. Chỉ bắt đầu OPEN khi đã khai báo xong.',
 24:'Mức tối thiểu|Đọc bảng mức cô lập từ thấp lên cao và dừng tại mức đầu tiên ngăn được hiện tượng đề yêu cầu.',
 28:'ROW_COUNT()|Sau UPDATE trừ kho, kiểm tra số dòng thay đổi ngay lập tức. Không đủ hàng có thể khiến điều kiện WHERE không khớp dòng nào dù lệnh chạy thành công.',
 42:'Tính khả chuyển|Khả năng dùng lại mã khi đổi hệ quản trị. Các hệ có thể dùng cú pháp khác nhau để khai báo biến và bắt lỗi.',
 45:'SELECT … INTO|Một bộ biến chỉ nhận một dòng. Nếu truy vấn có thể trả nhiều dòng, cần xác định lại điều kiện, tính gộp hoặc duyệt bằng con trỏ.',
 50:'MOD(i, 2)|Phần dư khi chia i cho 2. Phần dư bằng 0 cho biết i chẵn.',
 51:'READS SQL DATA · NO SQL|READS SQL DATA mô tả hàm đọc dữ liệu mà không sửa. NO SQL mô tả hàm không chứa câu lệnh SQL.',
 55:'Mã 1062|Trong bài này, giá trị khóa đã tồn tại nên thao tác thêm bị từ chối. CONTINUE vẫn cho chạy lệnh kế tiếp.',
 64:'Partially committed|Đã chạy xong lệnh cuối nhưng chưa bảo đảm kết quả được lưu bền vững. Khi việc cam kết hoàn tất, giao dịch mới ở trạng thái committed.',
 66:'Snapshot · Ảnh chụp|Phiên bản dữ liệu dùng cho lần đọc nhất quán. Trong tình huống InnoDB của đề, hai lần đọc thường trong cùng giao dịch dùng chung ảnh chụp.',
 68:'Event|Tác vụ hẹn giờ. Mốc chạy là đầu tháng mới, còn dữ liệu cần tổng hợp thuộc tháng ngay trước đó.',
 71:'ROLLBACK · RESIGNAL|ROLLBACK hủy các thay đổi chưa cam kết. RESIGNAL chuyển tiếp ngoại lệ vừa bắt để nơi gọi biết giao dịch đã thất bại.',
 73:'RELEASE SAVEPOINT|Xóa tên mốc để không thể quay lại mốc đó. Các thay đổi vẫn thuộc giao dịch đang mở.',
 79:'IN · DISTINCT|IN kiểm tra một giá trị có thuộc tập kết quả hay không. Khi nối, một phim có thể khớp nhiều dòng. DISTINCT chỉ giữ một bản của mỗi bộ giá trị được chọn.',
 87:'Chiếu sớm|Chỉ giữ cột cần thiết trước bước tiếp theo. Mỗi dòng hẹp hơn nên tốn ít byte hơn ngay cả khi số dòng không đổi.'
}
const essayTopics='sum avg cursor trigger fn event txn bill date rw join join join param loops cases handler trigger txn graph save reads join union plan'.split(' ')
const essayTerms=[
 'IN · OUT|IN nhận mã nhân viên. OUT chuyển tổng doanh thu về biến của người gọi.',
 'NULLIF|NULLIF(tổng, 0) trả NULL khi tổng tín chỉ bằng 0 để tránh chia cho 0.',
 'CASE|Xét các ngưỡng điểm từ cao xuống thấp cho từng sinh viên vừa đọc.',
 '', 'GROUP BY · LIMIT|Gom dòng theo mã rồi tính tổng mỗi nhóm. Sau khi sắp giảm dần, LIMIT 1 lấy một nhóm đứng đầu.',
 'Trigger và Event|Trigger tính khi dòng thay đổi. Event chạy theo giờ để chốt số liệu.',
 'SIGNAL|Phát sinh lỗi khi điều kiện nghiệp vụ bị vi phạm, chẳng hạn số dư không đủ, để bộ xử lý lỗi hủy giao dịch.',
 '', 'EVERY 1 MONTH|Lặp tác vụ theo tháng. Mỗi lần chốt cần xác định lại hai mốc của tháng vừa qua.',
 'Đồ thị ưu tiên|Vẽ cạnh từ giao dịch thực hiện thao tác xung đột trước tới giao dịch thực hiện sau. Chu trình cho thấy không thể sắp tuần tự theo các cạnh.',
 '', '', '', 'Biến tạm|Giữ ngày thứ nhất trước khi gán đè để hoán đổi hai mốc mà không mất giá trị.',
 'CHAR_LENGTH|Đếm số ký tự để xác định khi nào vòng lặp đã duyệt hết chuỗi.',
 'NOT FOUND|Bộ xử lý nhận biết truy vấn không tìm thấy khách. Cần phân biệt trường hợp này với khách có mức chi tiêu thấp.',
 extraTerms[55], 'Toán tử <=>|So sánh cả khi có NULL. Hai vế cùng NULL được xem là bằng nhau, chỉ một vế NULL thì khác nhau.',
 'LAST_INSERT_ID()|Lấy mã tự tăng vừa sinh trên kết nối hiện tại để gắn các dòng chi tiết với đúng đơn hàng.',
 'Sắp xếp tô pô|Chọn một đỉnh không có cạnh đi vào, ghi tên giao dịch, bỏ đỉnh và lặp lại. Nếu còn đỉnh nhưng không chọn được thì có chu trình.',
 '', extraTerms[66],extraTerms[79], 'De Morgan|Khi đưa NOT vào trong ngoặc, đổi AND thành OR hoặc ngược lại và phủ định từng điều kiện.',
 'EXPLAIN|Xem kế hoạch dự kiến của truy vấn để đối chiếu thứ tự truy cập các bảng với phương án đã tính.',
 'root · Port|root là tài khoản quản trị. Port là số cổng ứng dụng dùng để kết nối đến dịch vụ MySQL.',
 'GRANT|Cấp quyền thực hiện thao tác cho tài khoản trên phạm vi cơ sở dữ liệu hoặc bảng đã chỉ định.',
 'rental · inventory|rental ghi nhận lượt thuê. inventory xác định bản phim cụ thể để nối lượt thuê với phim.',
 'LIKE · FULLTEXT|LIKE so khớp mẫu ký tự. FULLTEXT hỗ trợ tìm theo từ trong nội dung văn bản.',
 'Truy vấn con · LIMIT|Dùng kết quả của SELECT bên trong cho truy vấn ngoài. ORDER BY xếp hạng trước khi LIMIT lấy mười dòng.',
 'LEFT JOIN · COUNT|Giữ cả dòng bên trái chưa có lượt thuê. Đếm mã lượt thuê khác NULL để trường hợp đó nhận 0.',
 'NOT EXISTS|Giữ dòng bên ngoài khi truy vấn con không tìm được dòng phù hợp.',
 'Thủ tục · CALL|Gọi thủ tục với mã phim để thực hiện nhóm lệnh tra cứu đã lưu.',
 'Hàm · RETURN|Hàm nhận đối số của lượt thuê và trả một kết quả dùng được trong SELECT.',
 'EXISTS|Chỉ cần tìm thấy một dòng thỏa điều kiện quá hạn là phép kiểm tra đúng.',
 'Cursor|Duyệt từng dòng kết quả để xét mức giảm. Cờ hết dữ liệu cho biết khi nào cần dừng.',
 'Nhật ký thanh toán|Trigger dùng dữ liệu dòng vừa thay đổi để lưu dấu thao tác trên payment.',
 'Tình trạng bản phim|Mỗi inventory_id ứng với một bản phim. Lượt thuê chưa có ngày trả cho biết bản đó đang được thuê.',
 'VIEW|Đặt tên cho truy vấn để có thể đọc danh sách khách hàng bằng SELECT như với một bảng.',
 'GROUP_CONCAT|Ghép các giá trị trong cùng nhóm thành chuỗi để mỗi diễn viên có một dòng tổng hợp.',
 'LEFT JOIN · SUM|Giữ khách chưa có thanh toán, cộng tiền theo từng khách và đổi tổng NULL thành 0 nếu cần.'
]
function glossary(lines,label){
 return `<section class="gloss"><strong>${label}</strong><dl>${lines.filter(Boolean).map(line=>{
  const [term,meaning]=line.split('|')
  return `<dt>${esc(term)}</dt><dd>${esc(meaning)}</dd>`
 }).join('')}</dl></section>`
}
const answerExamples={
 2:'CALL P5(12);',
 4:`DELIMITER $$
CREATE PROCEDURE DemSV(IN p_lop VARCHAR(20), OUT p_dem INT)
BEGIN
  SELECT COUNT(*) INTO p_dem FROM SinhVien WHERE MaLop = p_lop;
END$$
DELIMITER ;
CALL DemSV('A1', @n);
SELECT @n;`,
 5:`DELIMITER $$
CREATE PROCEDURE P(INOUT a INT)
BEGIN
  SET a = a + 3;
END$$
DELIMITER ;
SET @x = 8;
CALL P(@x);
SELECT @x;`,
 43:'SELECT COALESCE(SUM(b.Tien), 0) FROM BanHang b WHERE b.MaNV = p_ma;',
 55:'DECLARE CONTINUE HANDLER FOR 1062 SET loi = 1;',
 71:`DECLARE EXIT HANDLER FOR SQLEXCEPTION
BEGIN
  ROLLBACK;
  RESIGNAL;
END;`,
 73:'RELEASE SAVEPOINT <tên>;'
}
function patternFor(key,id){
 const sample=[studyTopics[key].at(-1),answerExamples[id]].filter(Boolean).join('\n\n')
 const formula='avg reads rw graph bill parse proj filter join union cost plan'.split(' ').includes(key)
 const label=formula?'Quy tắc và cách tính':'Cú pháp và ví dụ'
 return `<details class="pattern"><summary>${label} ${ico('down')}</summary>
 ${!formula&&sample.includes('<')?'<p>Thay phần trong &lt; &gt; bằng nội dung của bài. [ ] đánh dấu phần tùy chọn. Dấu | phân cách các lựa chọn.</p>':''}
 ${code(sample,formula?'Cách áp dụng':'Mẫu MySQL')}</details>`
}
function answerPanel(q,choice){
 const key=topicById[q.id], ok=choice===q.key
 const extension=['graph','sum'].includes(key)||[28,45,51,55,66,71,73].includes(q.id)
 const syntax=quizSyntax[key]
 return (syntax?syntaxFirst(syntax):patternFor(key,q.id).replace('<details ','<details open '))
  +hint(q.explanation,(ok?'Chính xác':'Chưa đúng')+' · Đáp án '+ 'ABCD'[q.key]+' · '+esc(q.options[q.key]),ok)
  +glossary([...studyTopics[key].slice(0,-1),extraTerms[q.id]],extension?'Kiến thức bổ sung cho câu vận dụng':'Thuật ngữ trong câu')
  +(syntax && (answerExamples[q.id] || ['param','sum','cursor','date','join','union'].includes(key))?patternFor(key,q.id):'')
}
function essayKnowledge(i){
 const key=essayTopics[i]
 return glossary([...(key?studyTopics[key].slice(0,-1):[]),essayTerms[i]],key?'Kiến thức áp dụng trong lời giải':'Thuật ngữ trong bài Lab')
}
