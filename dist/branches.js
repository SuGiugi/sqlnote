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
function ifGuide(n){
 const section=([title,desc,sql,trap])=>`<h3>${title}</h3>${mode===0?`<p>${desc}</p>`:''}${mode!==1?code(sql):''}${mode!==2?hint(trap):''}`
 return `<div class="variables">
 ${mode===0?`<p>${n.summary}</p><h3>Quy tắc cú pháp MySQL</h3>
 <ul><li>Viết IF điều_kiện THEN. Có thể dùng AND, OR, NOT và ngoặc để nhóm điều kiện.</li>
 <li>Mỗi nhánh đã viết phải có ít nhất một lệnh. Có thể viết nhiều lệnh liên tiếp, mỗi lệnh kết thúc bằng dấu chấm phẩy.</li>
 <li>ELSEIF và ELSE đều tùy chọn. Mỗi IF mở khối cần một END IF; riêng.</li></ul>
 <p>Bốn mẫu sau nằm trong thân thủ tục có tham số p_han_muc và p_hang. Muốn thực thi ngay, dùng thủ tục hoàn chỉnh ở cuối mục.</p>`:''}
 ${ifForms.map(section).join('')}
 ${ifExtras.map(section).join('')}
 ${mode===1?'':`<h3>Thủ tục hoàn chỉnh theo slide 28</h3>
 ${mode===0?'<p>Giữ hai mốc của slide và thêm nhánh CHUA_XET cho NULL. Chạy phần CREATE một lần, sau đó đổi đối số đầu tiên của CALL để thử lại.</p>':''}
 ${code(n.sql)}`}
 ${mode===0?`<h3>Thử các giá trị biên</h3><p>Chọn hạn mức để xem nhánh được thực hiện trong thủ tục trên.</p><section id="ifTrace">${limitResult(3)}</section>
 <p>Tra cứu MySQL 8.4 về <a href="https://dev.mysql.com/doc/refman/8.4/en/if.html">câu lệnh IF</a> và <a href="https://dev.mysql.com/doc/refman/8.4/en/flow-control-functions.html">hàm IF()</a>.</p>`:''}
 </div>`
}
