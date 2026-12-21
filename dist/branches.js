const ifNote={
 id:'n3-if',ci:3,ch:'3',num:'3.2',slides:'23–28',
 title:'Rẽ nhánh IF, ELSEIF, ELSE và IF lồng nhau',
 summary:'Chọn cách viết theo việc cần làm khi điều kiện sai. Nếu chỉ cần làm thêm một việc khi đúng, dùng IF khuyết. Nếu phải chọn một kết quả, dùng ELSE hoặc ELSEIF. Khi quyết định sau phụ thuộc vào quyết định trước, có thể lồng IF.',
 trap:'ELSEIF viết liền để thêm nhánh vào IF hiện tại. ELSE IF viết tách mở một IF mới bên trong ELSE, vì vậy phải có thêm END IF; cho khối con.',
 sql:`DELIMITER $$
CREATE PROCEDURE XepHangIF(
  IN p_han_muc DECIMAL(15,2), OUT p_hang VARCHAR(12)
)
BEGIN
  IF p_han_muc IS NULL THEN
    SET p_hang = 'CHUA_XET';
  ELSEIF p_han_muc > 50000 THEN
    SET p_hang = 'PLATINUM';
  ELSEIF p_han_muc >= 10000 THEN
    SET p_hang = 'GOLD';
  ELSE
    SET p_hang = 'SILVER';
  END IF;
END$$
DELIMITER ;
CALL XepHangIF(50000, @hang);
SELECT @hang;`
}
const ifForms=[
 ['IF khuyết · Một nhánh','Chỉ sửa giá trị khi điều kiện đúng. Trong ví dụ, hạn mức hợp lệ được giữ nguyên.',
`IF p_han_muc < 0 THEN
  SET p_han_muc = 0;
END IF;`,
'Không có ELSE và điều kiện không đúng thì MySQL đi tiếp sau END IF. Biến chưa từng được gán có thể vẫn là NULL.'],
 ['IF … ELSE · Hai nhánh','Chọn một trong hai hành động. Ở đây chỉ hạn mức đã biết và không âm mới hợp lệ.',
`IF p_han_muc IS NOT NULL AND p_han_muc >= 0 THEN
  SET p_hang = 'HOP_LE';
ELSE
  SET p_hang = 'KIEM_TRA';
END IF;`,
'ELSE không kèm điều kiện hay THEN. Dùng IS NULL để kiểm tra giá trị thiếu, vì phép so sánh = NULL không trả về TRUE.'],
 ['IF … ELSEIF … ELSE · Nhiều nhánh','Giả sử hạn mức đã có giá trị. Kiểm tra từ ngưỡng cao xuống thấp. MySQL chỉ chạy nhánh đúng đầu tiên.',
`IF p_han_muc > 50000 THEN
  SET p_hang = 'PLATINUM';
ELSEIF p_han_muc >= 10000 THEN
  SET p_hang = 'GOLD';
ELSE
  SET p_hang = 'SILVER';
END IF;`,
'Có thể thêm nhiều ELSEIF, mỗi nhánh đều cần THEN. Nếu thử >= 10000 trước thì 60.000 cũng bị xếp GOLD. Cả chuỗi chỉ có một END IF;'],
 ['IF lồng nhau · Hai cấp quyết định','Xét có dữ liệu hay chưa trước, sau đó mới phân hạng trong nhánh ELSE. Có thể đặt IF con trong THEN hoặc ELSE.',
`IF p_han_muc IS NULL THEN
  SET p_hang = 'CHUA_XET';
ELSE
  IF p_han_muc > 50000 THEN
    SET p_hang = 'PLATINUM';
  ELSEIF p_han_muc >= 10000 THEN
    SET p_hang = 'GOLD';
  ELSE
    SET p_hang = 'SILVER';
  END IF; -- đóng IF con
END IF;   -- đóng IF cha`,
ifNote.trap]
]
const ifExtras=[
 ['Hai IF độc lập có thể cùng chạy','So sánh với một chuỗi ELSEIF. Ở đây cả hai điều kiện đều đúng khi hạn mức bằng 60.000.',
`IF p_han_muc > 50000 THEN
  SET p_hang = 'PLATINUM';
END IF;
IF p_han_muc >= 10000 THEN
  SET p_hang = 'GOLD';
END IF;`,
'Lệnh thứ hai ghi đè PLATINUM thành GOLD. Dùng hai IF riêng khi muốn kiểm tra cả hai việc, dùng ELSEIF khi các kết quả phải loại trừ nhau.'],
 ['Hàm IF() trong SELECT','Khi cần chọn một giá trị trong biểu thức SQL, dùng IF(điều_kiện, giá_trị_đúng, giá_trị_còn_lại). Ví dụ Sakila này chạy trực tiếp trong cửa sổ SQL.',
`SELECT rental_id,
       IF(return_date IS NULL, 'Đang thuê', 'Đã trả') AS trang_thai
FROM rental
ORDER BY rental_id LIMIT 5;

SELECT IF(NULL, 'A', 'B') AS ket_qua;`,
'Hàm IF() không dùng THEN hoặc END IF. Điều kiện bằng 0 hoặc NULL chọn đối số thứ ba, nên SELECT cuối trả B.']
]
const ifLimits=[null,9999,10000,50000,50001]
function limitResult(index){
 const v=ifLimits[index]
 const reason=v===null?'IS NULL đúng nên thủ tục dừng xét ngay ở nhánh đầu.':v>50000?'Hạn mức lớn hơn 50.000 nên bỏ qua các nhánh sau.':v>=10000?'Điều kiện > 50.000 sai, nhưng >= 10.000 đúng. Cả hai mốc 10.000 và 50.000 đều thuộc GOLD.':'Không có điều kiện nào đúng nên chạy ELSE.'
 const rank=v===null?'CHUA_XET':v>50000?'PLATINUM':v>=10000?'GOLD':'SILVER'
 return `<div class="vsteps">${ifLimits.map((x,i)=>`<button data-limit="${i}" aria-pressed="${index===i}">${x===null?'NULL':x.toLocaleString('vi-VN')}</button>`).join('')}</div><div aria-live="polite">${hint(reason,'@hang = '+rank,true)}</div>`
}
function branchSection([title,desc,sql,trap]){
 return `<h3>${title}</h3>${mode===0?`<p>${desc}</p>`:''}${mode!==1?code(sql):''}${mode!==2?hint(trap):''}`
}
function ifGuide(n){
 return `<div class="variables">
 ${mode===0?`<p>${n.summary}</p><h3>Quy tắc cú pháp MySQL</h3>
 <ul><li>Viết IF điều_kiện THEN. Có thể dùng AND, OR, NOT và ngoặc để nhóm điều kiện.</li>
 <li>Mỗi nhánh đã viết phải có ít nhất một lệnh. Có thể viết nhiều lệnh liên tiếp, mỗi lệnh kết thúc bằng dấu chấm phẩy.</li>
 <li>ELSEIF và ELSE đều tùy chọn. Mỗi IF mở khối cần một END IF; riêng.</li></ul>
 <p>Bốn mẫu sau nằm trong thân thủ tục có tham số p_han_muc và p_hang. Muốn thực thi ngay, dùng thủ tục hoàn chỉnh ở cuối mục.</p>`:''}
 ${ifForms.map(branchSection).join('')}
 ${ifExtras.map(branchSection).join('')}
 ${mode===1?'':`<h3>Thủ tục hoàn chỉnh theo slide 28</h3>
 ${mode===0?'<p>Giữ hai mốc của slide và thêm nhánh CHUA_XET cho NULL. Chạy phần CREATE một lần, sau đó đổi đối số đầu tiên của CALL để thử lại.</p>':''}
 ${code(n.sql)}`}
 ${mode===0?`<h3>Thử các giá trị biên</h3><p>Chọn hạn mức để xem nhánh được thực hiện trong thủ tục trên.</p><section id="ifTrace">${limitResult(3)}</section>
 <p><a href="#case">So sánh với CASE</a></p><p>Tra cứu MySQL 8.4 về <a href="https://dev.mysql.com/doc/refman/8.4/en/if.html">câu lệnh IF</a> và <a href="https://dev.mysql.com/doc/refman/8.4/en/flow-control-functions.html">hàm IF()</a>.</p>`:''}
 </div>`
}

const caseTopic='n3-2'
const caseForms=[
 ['CASE đơn · So sánh một giá trị','Theo slide 29–30, thời gian giao hàng phụ thuộc vào quốc gia. Viết biểu thức cần so ngay sau CASE rồi liệt kê các giá trị ở WHEN. Trong ví dụ này, tham số nhận trực tiếp tên quốc gia để bạn thử mà không cần bảng khách hàng.',
`DELIMITER $$
CREATE PROCEDURE SoNgayGiao(IN p_nuoc VARCHAR(50), OUT p_ngay INT)
BEGIN
  CASE p_nuoc
    WHEN 'USA' THEN SET p_ngay = 2;
    WHEN 'Canada' THEN SET p_ngay = 3;
    ELSE SET p_ngay = 5;
  END CASE;
END$$
DELIMITER ;
CALL SoNgayGiao('Canada', @ngay);
SELECT @ngay;`,
'Kết quả là 3. CASE p_nuoc so sánh bằng, vì thế WHEN NULL không bắt được giá trị NULL. Nếu cần xử lý riêng, dùng CASE WHEN p_nuoc IS NULL THEN …'],
 ['CASE điều kiện · So sánh theo khoảng','Theo slide 31–32, mỗi WHEN chứa một điều kiện đầy đủ. Có thể kết hợp AND, OR, NOT. Thủ tục dưới đây dùng cùng ngưỡng với bài IF và bổ sung một nhánh khi chưa có hạn mức.',
`DELIMITER $$
CREATE PROCEDURE XepHangCase(IN p_han_muc DECIMAL(15,2),
                            OUT p_hang VARCHAR(12))
BEGIN
  CASE
    WHEN p_han_muc IS NULL THEN SET p_hang = 'CHUA_XET';
    WHEN p_han_muc > 50000 THEN SET p_hang = 'PLATINUM';
    WHEN p_han_muc >= 10000 THEN SET p_hang = 'GOLD';
    ELSE SET p_hang = 'SILVER';
  END CASE;
END$$
DELIMITER ;
CALL XepHangCase(50000, @hang);
SELECT @hang;`,
'Cả 10.000 và 50.000 đều thuộc GOLD. Không cần kiểm tra thêm <= 50000 vì nhánh trước đã xử lý mọi giá trị lớn hơn 50.000.'],
 ['CASE lồng nhau · Hai cấp xét duyệt','Kiểm tra trạng thái khách trước. Chỉ khi khách đang hoạt động mới xét phí theo cửa hàng. Mỗi CASE mở ra một khối riêng.',
`DELIMITER $$
CREATE PROCEDURE PhiGiao(IN p_active INT, IN p_store INT, OUT p_phi INT)
BEGIN
  CASE p_active
    WHEN 1 THEN
      CASE p_store
        WHEN 1 THEN SET p_phi = 15000;
        WHEN 2 THEN SET p_phi = 20000;
        ELSE SET p_phi = NULL;
      END CASE;
    ELSE SET p_phi = NULL;
  END CASE;
END$$
DELIMITER ;
CALL PhiGiao(1, 2, @phi);
SELECT @phi;`,
'Kết quả là 20.000. Cần hai END CASE; để đóng hai câu lệnh. Trong thủ tục, muốn gán giá trị thiếu hãy viết ELSE SET p_phi = NULL; thay vì ELSE NULL.'],
 ['Biểu thức CASE · Trả giá trị trong SELECT','Trong Sakila, cần thêm cột trạng thái cho mỗi lượt thuê. Sau THEN là giá trị của cột, không phải lệnh SET. Biểu thức cũng dùng được ở vế phải của SET hoặc UPDATE.',
`SELECT rental_id,
       CASE WHEN return_date IS NULL THEN 'Đang thuê'
            ELSE 'Đã trả'
       END AS trang_thai
FROM rental
ORDER BY rental_id LIMIT 5;

SELECT CASE 2 WHEN 1 THEN 'Một' END AS thieu_nhanh,
       CASE WHEN NULL IS NULL THEN 'Thiếu' END AS kiem_tra;`,
'Biểu thức kết thúc bằng END. Nếu không nhánh nào khớp và thiếu ELSE, biểu thức trả NULL. Câu SELECT thứ hai trả NULL và “Thiếu”.'],
 ['CASE trong SUM · Đếm có điều kiện','Muốn biết có bao nhiêu lượt đã trả và chưa trả tại từng cửa hàng, hãy đổi mỗi điều kiện thành 1 hoặc 0 rồi cộng theo nhóm.',
`SELECT i.store_id, COUNT(*) AS tong,
       SUM(CASE WHEN r.return_date IS NULL THEN 1 ELSE 0 END) AS chua_tra,
       SUM(CASE WHEN r.return_date IS NOT NULL THEN 1 ELSE 0 END) AS da_tra
FROM rental r JOIN inventory i USING(inventory_id)
GROUP BY i.store_id ORDER BY i.store_id;`,
'Tổng hai cột phải bằng tổng lượt. COUNT(CASE WHEN … THEN 1 ELSE 0 END) đếm cả số 0 vì COUNT chỉ bỏ NULL. Nếu dùng COUNT, bỏ ELSE 0 để các dòng không khớp trả NULL.']
]
const caseValues=[10,11,20,21,35]
function caseResult(index){
 const a=caseValues[index]
 const original=a>10?10:-1
 const corrected=a>20?20:original
 const why=a>20?'Cả hai điều kiện đều đúng. Đặt a > 10 trước sẽ bỏ qua nhánh cộng 20.':a>10?'Chỉ điều kiện a > 10 đúng. Khi a bằng 20, phép so sánh a > 20 vẫn sai.':'Cả hai điều kiện đều sai nên ELSE gán b bằng −1.'
 return `<div class="vsteps">${caseValues.map((x,i)=>`<button data-case-value="${i}" aria-pressed="${index===i}">a = ${x}</button>`).join('')}</div><div aria-live="polite">${hint(why,'Slide 33 cho b = '+original+' · Đổi thứ tự cho b = '+corrected,true)}</div>`
}
function caseGuide(n){
 const slide=['Thứ tự WHEN · Thử lại slide 33','Đoạn sau nằm trong thân thủ tục với a là đầu vào và b là INOUT. Bản này ưu tiên mức lớn hơn 20. Chọn giá trị a để so sánh với thứ tự gốc khi b ban đầu bằng 0.',n.sql,n.trap]
 return `<div class="variables">
 ${mode===0?`<p>${n.summary}</p>
 <h3>Chọn cú pháp theo kết quả cần nhận</h3>
 <ul><li><strong>Thực hiện lệnh trong thủ tục</strong> — Mỗi nhánh THEN hoặc ELSE có một hay nhiều lệnh, mỗi lệnh có dấu chấm phẩy. Đóng bằng <code>END CASE;</code></li>
 <li><strong>Trả về một giá trị</strong> — Dùng biểu thức CASE trong SELECT, SET hoặc UPDATE. Đóng bằng <code>END</code> rồi tiếp tục câu SQL.</li></ul>
 ${hint('Khi không có WHEN nào khớp và thiếu ELSE, câu lệnh CASE phát sinh lỗi 1339 (Case not found). Biểu thức CASE trả NULL. Với IF không có ELSE, chương trình đi tiếp sau END IF.','Nếu thiếu ELSE thì sao?')}`:''}
 ${caseForms.slice(0,2).map(branchSection).join('')}
 ${branchSection(slide)}
 ${mode===0?`<section id="caseTrace">${caseResult(4)}</section>`:''}
 ${caseForms.slice(2).map(branchSection).join('')}
 ${mode===0?'<p><a href="#if-else">So sánh với IF và ELSEIF</a> · Tài liệu MySQL 8.4 về <a href="https://dev.mysql.com/doc/refman/8.4/en/case.html">câu lệnh CASE</a> và <a href="https://dev.mysql.com/doc/refman/8.4/en/flow-control-functions.html">biểu thức CASE</a>.</p>':''}
 </div>`
}
