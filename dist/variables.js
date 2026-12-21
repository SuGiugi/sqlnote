const variableTopic='n3-1'
const variableTypes=[
 ['v_tong','DECLARE v_tong INT DEFAULT 0;','Biến cục bộ dùng để tính tạm. Khối khai báo và các khối con nhìn thấy nó từ chỗ khai báo đến END tương ứng. Mỗi lần vào khối, biến được khởi tạo lại. Không ghi DEFAULT thì giá trị ban đầu là NULL.'],
 ['p_ma','IN p_ma INT','Tham số của lần gọi hiện tại. Dùng được trong thân thủ tục và các khối con. Thủ tục khác được gọi bằng CALL chỉ nhận giá trị bạn truyền vào, không tự thấy biến cục bộ của bên gọi.'],
 ['@tong','SET @tong = 7;','Biến người dùng thuộc một kết nối. Có thể dùng trong và ngoài thủ tục trên cùng kết nối, không cần DECLARE. Đóng kết nối thì mất. Hai kết nối cùng tài khoản có hai biến @tong riêng.'],
 ['@@SESSION','SELECT @@SESSION.autocommit;','Biến hệ thống của phiên. Giá trị này điều khiển hành vi của MySQL cho kết nối hiện tại. SET SESSION chỉ đổi biến cho phiên hiện tại nếu biến cho phép thay đổi.'],
 ['@@GLOBAL','SELECT @@GLOBAL.autocommit;','Biến hệ thống cấp máy chủ. Với autocommit, giá trị toàn cục là mặc định cho phiên mới. Đổi nó không viết lại autocommit của phiên đang mở. Không phải biến nào cũng có cả hai phạm vi.']
]
const directions=[
 ['IN','Nhận giá trị','Không chép lại','Truyền 5, biến hoặc biểu thức. Đây là chế độ mặc định.'],
 ['OUT','Bắt đầu bằng NULL','Trả kết quả','Truyền biến để nhận kết quả. Giá trị cũ của biến không đi vào tham số.'],
 ['INOUT','Nhận giá trị cũ','Trả giá trị mới','Truyền biến đã gán nếu phép tính cần giá trị ban đầu.']
]
const variableSteps=[
 ['Trước CALL','5','7','99','Hai biến @ thuộc phiên. Các tham số và biến cục bộ chưa tồn tại.'],
 ['Vào thủ tục','5','7','NULL','Các ô lúc này là p_x, p_tong và p_cu trong thủ tục. OUT không nhận số 99. Biến v_cu được khởi tạo bằng 7.'],
 ['Sau các lệnh SET','6','13','7','p_x tăng từ 5 lên 6. p_cu nhận v_cu = 7. p_tong nhận 7 + 6 = 13. Các giá trị này đang ở trong thủ tục.'],
 ['Sau CALL','5','13','7','Trở về phiên gọi, @x vẫn bằng 5 vì IN không chép ngược. @tong và @cu nhận kết quả. Biến v_cu và các tham số của lần gọi đã hết phạm vi.']
]
const variableExamples=[
 ['Quy tắc khai báo và che tên trong khối lồng','Trong mỗi BEGIN … END, đặt DECLARE trước lệnh thực thi. Thứ tự là biến và điều kiện, sau đó CURSOR, cuối cùng HANDLER. Nếu cần khai báo thêm sau SET, hãy mở một khối BEGIN … END con. Không khai báo hai biến cùng tên trong cùng khối.',
`DELIMITER $$
CREATE PROCEDURE ThuPhamVi()
BEGIN
  DECLARE v INT DEFAULT 2;
  BEGIN
    DECLARE v INT DEFAULT 7;
    SET v = v + 1;
    SELECT v AS ben_trong;
  END;
  SELECT v AS ben_ngoai;
END$$
DELIMITER ;
CALL ThuPhamVi();`,
'Kết quả lần lượt là 8 và 2. Biến trong che biến ngoài. Nếu bỏ dòng DECLARE v ở khối trong, cả hai SELECT đều cho 3 vì cùng sửa một biến.'],
 ['SET hay SELECT … INTO trong Sakila?','Dùng SET để gán biểu thức. Dùng SELECT … INTO để lấy dữ liệu từ truy vấn. Ghép mỗi cột với một biến theo đúng thứ tự. Mẫu này đếm lượt thuê của một khách rồi chuyển số đếm ra ngoài.',
`DELIMITER $$
CREATE PROCEDURE DemLuotKhach(IN p_customer_id INT, OUT p_so BIGINT)
BEGIN
  DECLARE v_so BIGINT DEFAULT 0;
  SELECT COUNT(*) INTO v_so
  FROM rental AS r
  WHERE r.customer_id = p_customer_id;
  SET p_so = v_so;
END$$
DELIMITER ;
CALL DemLuotKhach(1, @so);
SELECT @so;`,
'Không có dòng phù hợp thì COUNT(*) không GROUP BY trả một dòng chứa 0. Với SELECT cột INTO, nếu truy vấn không trả dòng nào, MySQL báo NOT FOUND và biến giữ giá trị cũ. Nhiều dòng gây lỗi 1172. Khi cần duyệt hết, dùng cursor hoặc xử lý theo tập.'],
 ['Một dấu @ khác hai dấu @@ thế nào?','Chạy ba lệnh sau trong phiên A. Mở một kết nối B độc lập và chỉ chạy hai lệnh SELECT. Kiểm tra CONNECTION_ID() để biết hai cửa sổ có thật sự dùng hai kết nối hay không.',
`SET @autocommit = 42;
SELECT CONNECTION_ID(), @autocommit;
SELECT @@SESSION.autocommit, @@GLOBAL.autocommit;`,
'Phiên A thấy @autocommit = 42. Phiên B mới thấy NULL nếu chưa gán. Gán @autocommit không hề thay đổi chế độ tự động cam kết. ROLLBACK cũng không khôi phục giá trị cũ của biến @.'],
 ['Biến nào dùng được trong hàm, trigger và view?','Hàm lưu trữ của MySQL nhận tham số đầu vào và trả một giá trị bằng RETURN. Trong trigger, NEW và OLD là hai bản ghi theo sự kiện của từng dòng. View không nhận tham số và định nghĩa view không được tham chiếu biến @ hay biến cục bộ của thủ tục.',
`-- Lọc bên ngoài view trong cùng phiên
SET @kh = 1;
SELECT ID, name FROM customer_list WHERE ID = @kh;`,
'INSERT chỉ có NEW, DELETE chỉ có OLD, UPDATE có cả hai. Chỉ gán NEW.cột trong BEFORE INSERT hoặc BEFORE UPDATE cho cột cho phép sửa. Không gán OLD.cột.']
]
function variableStep(i){
 const [stage,...values]=variableSteps[i],note=values.pop()
 const names=i===0||i===3?['@x','@tong','@cu']:['p_x','p_tong','p_cu']
 return `<div class="vsteps">${variableSteps.map(([t],k)=>`<button data-stage="${k}" aria-pressed="${k===i}">${k+1}. ${t}</button>`).join('')}</div>
 <div aria-live="polite"><div class="vvalues">${values.map((v,j)=>`<div><code>${names[j]}</code><strong>${v}</strong></div>`).join('')}</div><p>${note}</p></div>`
}
function variableGuide(n){
 if(mode===1)return hint(n.trap)+variableExamples.map(([t,,,b])=>hint(b,t)).join('')
 if(mode===2)return code(n.sql)+variableExamples.map(([t,,sql])=>`<h3>${t}</h3>${code(sql)}`).join('')
 return `<div class="variables"><p>${n.summary}</p>
 <h3>Chọn biến theo nơi cần dùng</h3>
 ${variableTypes.map(([name,syntax,desc])=>`<div class="vrow"><code>${esc(syntax)}</code><p>${desc}</p></div>`).join('')}
 <h3>Chiều truyền tham số của thủ tục</h3>
 ${directions.map(([type,start,end,rule])=>`<div class="vrow"><strong class="blue">${type}</strong> · ${start} · ${end}<p>${rule}</p></div>`).join('')}
 <p>Gọi trực tiếp từ cửa sổ SQL thì dùng biến @ để nhận OUT hoặc INOUT. Trong thủ tục gọi một thủ tục khác, có thể truyền biến cục bộ làm nơi nhận. Không truyền hằng số vào vị trí cần ghi kết quả.</p>
 <h3>Thử theo dõi giá trị qua một lần CALL</h3>
 <p>Chọn từng bước để xem giá trị ở phía gọi và bên trong thủ tục. Phần mô phỏng dùng các số trong ví dụ dưới đây.</p>
 ${code(n.sql)}<section id="variableTrace">${variableStep(0)}</section>
 ${hint(n.trap)}
 ${variableExamples.map(([title,desc,sql,test])=>`<details><summary>${title}${ico('down')}</summary><p>${desc}</p>${code(sql)}${hint(test,'Đối chiếu',true)}</details>`).join('')}
 <p>Đọc thêm trong tài liệu MySQL 8.4 về <a href="https://dev.mysql.com/doc/refman/8.4/en/local-variable-scope.html">phạm vi biến</a>, <a href="https://dev.mysql.com/doc/refman/8.4/en/create-procedure.html">tham số</a> và <a href="https://dev.mysql.com/doc/refman/8.4/en/select-into.html">SELECT INTO</a>.</p></div>`
}
