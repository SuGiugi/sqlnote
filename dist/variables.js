const variableTopic='n3-1'
const parameterTopic='n3-params'
const parameterNote={
 id:parameterTopic,ch:'3',ci:3,num:'3.1',slides:'17–22',
 title:'Tham số thủ tục IN, OUT và INOUT',
 summary:'Tham số tồn tại trong một lần gọi thủ tục. Các khối con có thể đọc tham số nếu tên không bị che. IN, OUT và INOUT quy định chiều truyền giá trị giữa bên gọi và thủ tục.',
 sql:`DELIMITER $$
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
SELECT @x, @tong, @cu;`,trap:'Nếu tham số tên customer_id, WHERE customer_id = customer_id có thể so tham số với chính nó và lấy mọi dòng khi tham số khác NULL. Viết WHERE r.customer_id = p_customer_id. Tiền tố p_ cho tham số và v_ cho biến cục bộ là quy ước tự chọn. Dấu @ thực sự đổi loại biến.'
}
const variableTypes=[
 ['Biến cục bộ','DECLARE x INT DEFAULT 10;','Khối BEGIN … END','Được dùng từ chỗ khai báo đến END tương ứng và trong các khối con nếu tên không bị che. Mỗi lần vào khối, MySQL khởi tạo lại biến. Không có DEFAULT thì giá trị đầu là NULL.'],
 ['Biến người dùng','SET @x = 100;','Một kết nối','Không cần DECLARE. Dùng được trong và ngoài thủ tục trên cùng kết nối. Trước lần gán đầu tiên, @x là NULL. Giá trị còn sau CALL và mất khi kết nối đóng.'],
 ['Biến hệ thống phiên','SELECT @@SESSION.autocommit;','Một kết nối','MySQL định nghĩa sẵn tên và kiểu. Với biến cho phép sửa ở mức phiên, SET SESSION chỉ đổi cấu hình của kết nối đang dùng.'],
 ['Biến hệ thống toàn cục','SELECT @@GLOBAL.autocommit;','Máy chủ','Các kết nối đọc cùng giá trị toàn cục. Với autocommit, phiên mới lấy giá trị mặc định này khi kết nối. Phiên đang mở giữ giá trị SESSION riêng. SET GLOBAL cần quyền phù hợp và thường không giữ thay đổi sau khi khởi động lại.']
]
const scopeSteps=[
 ['Vào khối cha','10','—','100','DECLARE tạo x cục bộ bằng 10. Biến @x đã được gán 100 trước CALL. Dấu gạch ngang nghĩa là biến chưa hoặc không còn tồn tại.'],
 ['Trong khối con','10','20','120','Tên x trong phép cộng trỏ đến biến gần nhất, có giá trị 20. SET chỉ ghi vào @x nên @x thành 100 + 20 = 120. SELECT đầu tiên trả 20.'],
 ['Sau END con','10','—','120','Biến x của khối con hết phạm vi. Tên x lại trỏ đến biến ngoài. SELECT thứ hai trả 10 và 120.'],
 ['Sau CALL','—','—','120','Cả hai biến cục bộ đã hết phạm vi. SELECT @x trả 120. Gọi lại thủ tục mà không gán lại @x sẽ cho 140.']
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
function scopeStep(i){
 const [stage,outer,inner,user,why]=scopeSteps[i]
 return `<div class="vsteps">${scopeSteps.map(([t],k)=>`<button data-scope-step="${k}" aria-pressed="${k===i}">${k+1}. ${t}</button>`).join('')}</div>
 <div aria-live="polite"><div class="vvalues">${['x cha','x con','@x'].map((name,k)=>`<div><code>${name}</code><strong>${[outer,inner,user][k]}</strong></div>`).join('')}</div><p>${why}</p></div>`
}
function variableGuide(n){
 if(mode===1)return hint(n.trap)+variableExamples.map(([t,,,b])=>hint(b,t)).join('')
 if(mode===2)return code(n.sql)+variableExamples.map(([t,,sql])=>`<h3>${t}</h3>${code(sql)}`).join('')
 return `<div class="variables"><p>${n.summary}</p>
 <h3>So sánh bốn loại biến trong MySQL</h3>
 ${variableTypes.map(([name,syntax,scope,desc])=>`<div class="vrow"><strong>${name}</strong> · ${scope}<br><code>${esc(syntax)}</code><p>${desc}</p></div>`).join('')}
 ${hint(n.trap)}
 <h3>Quy tắc khi đọc và viết thủ tục</h3>
 <ol><li>Đặt DECLARE ở đầu mỗi khối, trước SET, SELECT và các lệnh thực thi khác. Khai báo biến và điều kiện trước cursor, sau cùng mới khai báo handler.</li>
 <li>Khối con dùng được biến của khối cha. Nếu con khai báo lại cùng tên, tên đó trỏ tới biến con cho đến END của khối con. Không khai báo trùng tên trong cùng khối.</li>
 <li>Thủ tục khác do bạn gọi không tự nhìn thấy biến cục bộ của bên gọi. Hãy truyền giá trị qua <a href="#tham-so">tham số</a>.</li>
 <li>Dùng SET để gán, SELECT … INTO để lấy dữ liệu vào biến. Khởi tạo biến cộng dồn bằng 0 vì NULL + 1 vẫn là NULL.</li></ol>
 <h3>Thử đoán kết quả khi x và @x cùng xuất hiện</h3>
 ${code(n.sql)}
 <section id="scopeTrace">${scopeStep(0)}</section>
 <h3>Kiểm tra các trường hợp dễ nhầm</h3>
 ${variableExamples.map(([title,desc,sql,test])=>`<details><summary>${title}${ico('down')}</summary><p>${desc}</p>${code(sql)}${hint(test,'Đối chiếu',true)}</details>`).join('')}
 <p>Tài liệu MySQL 8.4 về <a href="https://dev.mysql.com/doc/refman/8.4/en/local-variable-scope.html">biến cục bộ</a>, <a href="https://dev.mysql.com/doc/refman/8.4/en/user-variables.html">biến người dùng</a> và <a href="https://dev.mysql.com/doc/refman/8.4/en/using-system-variables.html">biến hệ thống</a>.</p></div>`
}
function parameterGuide(n){
 if(mode===1)return hint(n.trap)
 if(mode===2)return code(n.sql)
 return `<div class="variables"><p>${n.summary}</p>
 <h3>Chiều truyền tham số của thủ tục</h3>
 ${directions.map(([type,start,end,rule])=>`<div class="vrow"><strong class="blue">${type}</strong> · ${start} · ${end}<p>${rule}</p></div>`).join('')}
 <p>Gọi trực tiếp từ cửa sổ SQL thì dùng biến @ để nhận OUT hoặc INOUT. Trong thủ tục gọi một thủ tục khác, có thể truyền biến cục bộ làm nơi nhận. Không truyền hằng số vào vị trí cần ghi kết quả.</p>
 <h3>Thử theo dõi giá trị qua một lần CALL</h3>
 <p>Chọn từng bước để xem giá trị ở phía gọi và bên trong thủ tục. Phần mô phỏng dùng các số trong ví dụ dưới đây.</p>
 ${code(n.sql)}<section id="variableTrace">${variableStep(0)}</section>
 ${hint(n.trap)}
 <p><a href="#bien">Ôn lại phạm vi biến</a></p></div>`
}
