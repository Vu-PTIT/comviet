# Prompt triển khai game web 3D “Mâm Cơm Việt”

Hãy triển khai trọn vẹn game web 3D **Mâm Cơm Việt** bằng **Three.js**, với frontend **React + TypeScript (.tsx)** và backend **Rust**. Viết mã nguồn, tạo tài nguyên 3D và nối frontend với API thật. Bàn giao một game tiếng Việt chạy được từ đầu đến cuối, ưu tiên điện thoại. Người chơi có thể dọn một bữa cơm nhà trong khoảng một phút, gắp miếng đầu tiên cho người mình thương và lưu lại thành một tấm ảnh có lời nhắn.

**Câu hỏi dẫn dắt trải nghiệm là “Hôm nay bạn muốn mời ai ăn cơm?”** Hãy để người chơi trả lời bằng cách bày mâm. Họ có thể làm một bữa hai người chỉ có trứng chiên và rau luộc, hay một mâm đủ sáu chỗ ngồi. Cả hai đều đáng để lưu lại.

## 1. Những điều học từ bản tham khảo

Qua lượt chơi thử [Bento Simulator](https://bentosimulator.kosukuma.com/) ngày 14/12/2026, mình ghi nhận các tương tác dưới đây. Cột bên phải là hướng thiết kế riêng cho trò chơi mới.

| Quan sát trên Bento Simulator | Áp dụng vào Mâm Cơm Việt |
| --- | --- |
| Vào thẳng cảnh 3D nhìn từ trên xuống, hộp đã có sẵn một phần cơm. | Mở ngay trên mâm tròn đã có bát cơm và đũa. Phần giữa mâm chờ người chơi dọn món. |
| Khay dưới phân nhóm món, có hình thu nhỏ, tên và số phần đã đặt. Chọn một lần rồi chạm nhiều lần để đặt. | Chọn món đã nấu sẵn. Mỗi lần đặt, cả món và đồ đựng xuất hiện cùng nhau. |
| Có thể tô cơm, cắt hình, vẽ sốt và thêm phụ kiện. | Cho người chơi rắc hành, thêm lát ớt hoặc chan mỡ hành trực tiếp lên món. |
| Dùng đũa để di chuyển, có nút xoay, đổi cỡ, đổi lớp và hoàn tác. | Kéo để dịch cả đĩa. Dành đôi đũa cho hành động gắp thức ăn mời một người. |
| Khi hoàn thành, trò chơi nhận xét về màu sắc, độ đầy, cân đối, đa dạng và trang trí. Có thể đặt tên ảnh, lưu, chia sẻ và xem lại trong trình duyệt. | Quan tâm đến khoảng trống để mọi người cùng gắp. Tấm ảnh giữ lại tên bữa cơm và lời mời của người chơi. |

Lấy cảm hứng từ hình ảnh bát cơm riêng quanh các món ăn chung trong [“Mâm cơm” của Tuổi Trẻ Cuối Tuần](https://cuoituan.tuoitre.vn/mam-com-495567.htm). Cho phép mỗi nhà bày theo thói quen riêng. Tự thiết kế hình ảnh, âm thanh, câu chữ và bố cục. Không lấy mã nguồn, mô hình, linh vật hay tài nguyên của trang tham khảo.

## 2. Một lượt chơi mẫu

1. Mở trang, thấy mâm nhôm trên mặt bàn gỗ, bốn bát cơm men lam và bốn đôi đũa tre. Dòng gợi ý đầu tiên là **“Chọn món rồi chạm lên mâm để dọn nhé.”** Khay món đang mở sẵn ở nhóm **Món chính**.
2. Chọn **Cá kho tộ**, chạm phía trái mâm. Một thố đất nhỏ hạ xuống, bóng đổ thu lại, nghe tiếng đặt thố khẽ khàng. Thẻ cá kho hiện số 1.
3. Đặt **Canh chua cá lóc** ở phía đối diện, thêm **Rau muống luộc** và một chén **Nước mắm tỏi ớt** gần tâm mâm. Kéo chén mắm sang một bên để lấy chỗ cho đĩa rau.
4. Chọn **Thêm chút** → **Hành lá**, vuốt trên mặt cá kho. Vài khoanh hành xanh rơi theo đường tay, dừng bên trong thố. Kéo thố đi, hành đi cùng.
5. Chạm **Gắp mời**, chọn cá kho rồi chạm bát phía trên. Một miếng cá nhỏ được gắp sang bát. Nhập lời nhắn tùy thích, chẳng hạn *“Ba ăn miếng cá, con gỡ xương rồi.”*
6. Nhấn **Mời cả nhà!** Khay món trượt xuống, khung nhìn lùi nhẹ để thấy trọn mâm. Đặt tên ảnh **“Chiều mưa ở nhà ba”**, xem trước và tải ảnh về. Có thể quay lại chỉnh đúng mâm vừa bày.

## 3. Màn hình và cách điều khiển

**Bàn ăn là màn hình chính.** Bỏ qua màn chào, đăng nhập và hướng dẫn toàn màn hình. Lần đầu chỉ hiện một gợi ý ngắn, tự ẩn sau lần đặt món đầu tiên.

- **Phía trên** có tên game nhỏ, nút **4 người** để đổi giữa 2, 4, 6 chỗ, **Sổ cơm nhà** và nút âm thanh.
- **Ở giữa** là cảnh bàn ăn Three.js với camera trực giao nghiêng nhẹ để thấy vành bát và độ cao của món. Camera giữ ổn định khi bày. Bát cơm và đũa xếp trên bàn quanh vành mâm, quay theo từng chỗ ngồi. Đổi số người chỉ sắp lại các bộ bát đũa. Khi giảm số chỗ, ưu tiên giữ bát đã được gắp mời. Nếu số bát được mời vượt số chỗ mới, cho người chơi chọn bát giữ lại hoặc hủy thay đổi.
- **Sát khay món** có **Hoàn tác**, **Làm lại**, **Gắp mời** và nút chính **Mời cả nhà!**. Nút chính chỉ bật khi đã có ít nhất một món ăn, ngoài cơm, gia vị và nước chấm.
- **Khay dưới** có các mục **Mâm**, **Món chính**, **Rau**, **Canh**, **Ăn kèm**, **Đồ chấm**, **Bánh** và **Thêm chút**. Hàng mục và hàng thẻ món có thể vuốt ngang độc lập. Trên mỗi thẻ có ảnh, tên món và số phần đã đặt. Để lộ một phần thẻ tiếp theo để gợi ý còn món. Có dấu chọn và viền đậm cho mục đang dùng.
- Trên điện thoại, giữ cả mâm và khay trong cùng màn hình dọc. Vùng chạm tối thiểu 44 × 44 px. Trên máy tính, đặt khay dọc bên phải và dành phần còn lại cho bàn ăn. Mọi thao tác kéo đều có cách thay thế bằng chạm chọn rồi chạm đích.

### Quy tắc tương tác

- Chạm khoảng trống để đặt món đang chọn. Chạm món đã dọn để mở **Dời**, **Xoay**, **Đổi cỡ**, **Cất đi**. Có hai cỡ đĩa nhỏ và vừa. Chạm lại thẻ đang chọn để thôi đặt.
- Khi kéo, hiển thị bóng vị trí dự kiến. Giữ cả đáy bát đĩa trong vành mâm và chừa khe nhỏ giữa chúng. Nếu chỗ đặt bị vướng, thử vị trí hợp lệ gần nhất trong phạm vi nửa đường kính đĩa. Nếu vẫn chật, trả món về chỗ cũ và gợi ý *“Thử đổi sang đĩa nhỏ nhé.”* Không tự đẩy các món khác.
- Khi **Gắp mời** đang bật, làm sáng các món có thể gắp trên mâm, sau đó làm sáng các bát cơm khi đã chọn món. Mỗi bát nhận tối đa một miếng trong bản đầu. Gắp lần nữa sẽ thay miếng cũ. Dùng một lời nhắn chung cho tấm ảnh, có thể sửa lúc xem trước. Cho phép bỏ qua hoàn toàn bước này.
- Mỗi lần đặt, dời, cất, đổi mâm, gắp hoặc vuốt rắc gia vị tính là một bước hoàn tác. Đổi loại mâm giữ nguyên vị trí món. Khi bắt đầu mâm mới, lưu bản đang dọn trước.

## 4. Danh mục món cơm nhà

Cơm trắng có sẵn ở mỗi chỗ ngồi. Khi gợi ý mâm, dùng các nhóm món như kho, rim, rán, rau luộc hoặc xào, canh, món ăn kèm và đồ chấm. Mâm nhỏ có thể chỉ gồm cơm và hai món. Mâm ngày Tết có thể thêm bánh. Các tên vùng trong mâm gợi ý mô tả nguồn cảm hứng, vì cách nấu và bày thay đổi theo từng nhà. [Mâm cơm, Tuổi Trẻ Cuối Tuần](https://cuoituan.tuoitre.vn/mam-com-495567.htm)

Dựng **mô hình 3D cho đủ 40 món, đồ ăn kèm và đồ chấm** trong hai bảng. Mỗi món có hình khối nguyên liệu, đồ đựng và vật liệu riêng phù hợp với mô tả. Tạo ảnh thẻ chọn từ chính cảnh render mô hình. Dùng cùng mô hình trong lúc chơi và khi xuất ảnh. Ưu tiên hoàn thiện 12 món cơ bản trước để kiểm thử lượt chơi đầu, sau đó bổ sung đủ danh mục và chín mâm gợi ý vào bản bàn giao.

### 12 món cơ bản

| Nhóm | Món | Dấu hiệu nhận diện |
| --- | --- | --- |
| Món chính | Cá kho tộ | Thố đất nâu, khoanh cá ánh màu đường thắng, tiêu đen |
| Món chính | Thịt kho trứng | Miếng ba chỉ vuông xen lớp mỡ trong, trứng vịt bổ đôi, nước kho màu hổ phách. Biến thể này còn gọi là thịt kho hột vịt |
| Món chính | Trứng chiên hành | Đĩa men lam, trứng vàng gấp nếp, rìa xém nhẹ |
| Món chính | Đậu hũ sốt cà | Miếng đậu cạnh vàng, sốt đỏ và múi cà chua |
| Rau | Rau muống luộc | Cọng dài xanh đậm cuộn thành bó, điểm vài ngọn lá |
| Rau | Cải thìa xào tỏi | Bẹ trắng xanh xếp quạt, lát tỏi vàng |
| Rau | Dưa leo | Lát cắt xéo xếp gối, ruột nhạt và viền xanh |
| Canh | Canh chua cá lóc | Tô sâu, khúc cá có viền da sẫm, thơm, cà chua, bạc hà và đậu bắp cắt khoanh |
| Canh | Canh cua mồng tơi | Mảng riêu cua đồng nổi trên mồng tơi xanh và lát mướp hương |
| Canh | Canh bí đỏ đậu phộng nấu chay | Khối bí cam, đậu phộng giã dập và ngò trong tô nước canh rau củ |
| Đồ chấm | Nước mắm tỏi ớt | Chén nhỏ, màu hổ phách, tỏi ớt nổi trên mặt |
| Đồ chấm | Nước tương | Chén sứ trắng, mặt nước nâu sẫm có vệt phản sáng |

### 28 món bổ sung

| Nhóm | Món | Dấu hiệu nhận diện |
| --- | --- | --- |
| Món chính | Ba chỉ rang cháy cạnh | Lát ba chỉ mỏng có mép nâu xém, phủ hành lá và tiêu |
| Món chính | Đậu phụ rán | Miếng đậu vuông vàng giòn, một miếng cắt lộ ruột trắng |
| Món chính | Cá nục kho cà chua | Cá nhỏ kho nguyên con, xếp song song, có múi cà chua và ớt |
| Món chính | Thịt ba chỉ luộc | Lát thịt chín màu sáng, thấy rõ lớp bì, mỡ và nạc |
| Món chính | Gà kho sả ớt | Khúc gà áo nước kho nâu, sả băm vàng nhạt và lát ớt đỏ |
| Món chính | Tôm rim | Tôm cong vỏ đỏ cam, phủ lớp nước rim sánh |
| Món chính | Gà luộc | Miếng gà da vàng chặt vừa ăn, rắc lá chanh thái chỉ |
| Món chính | Nem rán (chả giò) | Cuốn vỏ vàng giòn, một cuốn cắt chéo lộ nhân thịt, miến và mộc nhĩ |
| Món chính | Giò lụa (chả lụa) | Khoanh giò trắng hồng có lỗ khí nhỏ, cắt miếng hình quạt |
| Món chính | Thịt đông | Khối thạch nước thịt trong nhạt, thấy miếng chân giò và mộc nhĩ |
| Món chính | Thịt heo ngâm nước mắm | Lát thịt mỏng có viền mỡ trong, mặt thịt phớt màu hổ phách |
| Rau | Bắp cải luộc | Lá cuộn mềm màu xanh nhạt, cuống trắng xếp thành bó |
| Rau | Rau củ luộc | Đĩa đậu bắp nguyên trái, cà rốt cắt khúc và bông cải |
| Rau | Rau lang luộc | Ngọn khoai lang xanh sẫm, lá bản lớn, cọng mềm |
| Canh | Canh hến nấu bầu | Nước canh nhạt, bầu thái sợi hoặc lát mỏng, ruột hến nhỏ và hành |
| Canh | Canh cải nấu tôm | Cải xanh cắt khúc, tôm hồng và nước canh trong |
| Canh | Canh khổ qua nhồi thịt | Khoanh khổ qua xanh có rìa gợn và nhân thịt nằm giữa |
| Canh | Canh sấu thịt nạc | Quả sấu xanh rêu, miếng thịt nạc mỏng, cà chua và hành trong tô canh |
| Canh | Canh măng móng giò | Măng khô nâu vàng, miếng móng giò và vài cọng hành |
| Ăn kèm | Cà pháo muối | Cà nhỏ tròn màu trắng ngà, vài quả chẻ đôi, điểm ớt |
| Ăn kèm | Dưa món | Củ cải, đu đủ và cà rốt cắt lượn sóng trong chén nhỏ |
| Ăn kèm | Củ kiệu tôm khô | Củ kiệu trắng thon và vài con tôm khô cam đỏ |
| Ăn kèm | Dưa hành | Củ hành muối tròn, trắng trong hoặc phớt tím |
| Đồ chấm | Mắm ruốc Huế | Chén nhỏ, mắm sệt màu nâu tím, dùng biến thể pha với ớt |
| Đồ chấm | Kho quẹt | Thố nhỏ, nước mắm kho sánh sẫm, tóp mỡ, tiêu và tôm khô |
| Đồ chấm | Nước mắm trứng dằm | Chén nước mắm màu nâu trong có lòng đỏ và vụn lòng trắng trứng luộc |
| Bánh | Bánh chưng | Bánh vuông, nếp xanh nhạt, mặt cắt lộ đậu vàng và nhân thịt |
| Bánh | Bánh tét nhân mặn | Khoanh bánh tròn, vành nếp xanh nhạt, lõi đậu xanh và ba chỉ |

### Mâm gợi ý

Thêm hai lựa chọn **mâm nhôm** và **mâm tre đan**, cùng ba cách điểm món **hành lá**, **ớt lát**, **mỡ hành**. Đặt chín mâm gợi ý trong mục **Mâm**, ưu tiên dãy cơm nhà trước. Mỗi gợi ý có bố cục sẵn theo kích thước đồ đựng. Người chơi có thể đổi và dời từng món.

- **Tan học về** · Trứng chiên hành, rau muống luộc, nước mắm tỏi ớt.
- **Chiều mưa** · Cá kho tộ, canh chua cá lóc, dưa leo, nước mắm tỏi ớt.
- **Bữa cơm chay** · Đậu hũ sốt cà, cải thìa xào tỏi, canh bí đỏ đậu phộng nấu chay, nước tương.
- **Trưa hè Bắc Bộ** · Ba chỉ rang cháy cạnh, canh cua mồng tơi, đậu phụ rán, cà pháo muối. [Mâm cơm hè đặc trưng miền Bắc, VnExpress Cooking](https://vnexpress.net/doi-song-cooking-mam-com-he-dac-trung-mien-bac-4592992.html)
- **Cơm nhà miền Trung** · Cá nục kho cà chua, canh hến nấu bầu, thịt ba chỉ luộc, mắm ruốc Huế. [Cách kho cá nục, Tuổi Trẻ](https://tuoitre.vn/ca-nuc-ca-com-ca-thac-lac-rim-kho-lam-cha-khong-chan-moi-ngay-20210823181743564.htm) · [Canh hến nấu bầu, Món ngon mỗi ngày](https://www.youtube.com/watch?v=2REdo0PWojY) · [Gợi ý mâm cơm miền Trung, Ngôi Sao](https://ngoisao.vnexpress.net/9x-da-nang-goi-y-mam-com-mien-trung-4364603.html)
- **Bữa cơm miền Tây** · Cá kho tộ, canh chua cá lóc, rau củ luộc, kho quẹt. [Dining in the Delta, Vietnam Tourism](https://vietnam.travel/things-to-do/dining-mekong-delta/) · [Canh chua cá lóc, VnExpress Cooking](https://vnexpress.net/doi-song-cooking-canh-chua-ca-loc-4597804.html) · [Rau củ chấm kho quẹt, Ngôi Sao](https://ngoisao.vnexpress.net/thuc-don-ngay-mua-cua-sao-viet-4291026.html)
- **Tết ở Hà Nội** · Bánh chưng, thịt đông, canh măng móng giò, dưa hành. [Mâm cỗ 30 Tết truyền thống của người Hà Nội, VnExpress Cooking](https://vnexpress.net/doi-song-cooking-mam-co-30-tet-truyen-thong-cua-nguoi-ha-noi-4709863.html)
- **Tết xứ Quảng** · Bánh tét nhân mặn, thịt heo ngâm nước mắm, dưa món. [Cơm nhà xứ Quảng, Thanh Niên](https://thanhnien.vn/com-nha-xu-quang-nho-dua-mon-cu-kieu-va-noi-gio-heo-ham-chuoi-chat-1851505330.htm) · [Món Tết miền Trung, VnExpress](https://vnexpress.net/7-mon-ngon-truyen-thong-ngay-tet-mien-trung-3145379.html)
- **Tết Nam Bộ** · Bánh tét nhân mặn, thịt kho trứng, canh khổ qua nhồi thịt, củ kiệu tôm khô. [Tết, Vietnam Tourism](https://vietnam.travel/vi/things-to-do/tet-tradition-reunion-taste/) · [Thịt kho hột vịt và canh khổ qua ngày Tết, Thanh Niên](https://thanhnien.vn/vi-sao-nguoi-mien-nam-an-thit-kho-hot-vit-canh-kho-qua-vao-ngay-tet-1851036174.htm)

### Dữ liệu món trong game

- Lưu mã món ổn định, tên hiển thị, tên gọi khác, nhóm, loại đồ đựng, kích cỡ mặc định và hình minh họa. Ví dụ **cá lóc / cá quả**, **thơm / dứa**, **bạc hà / dọc mùng**, **giò lụa / chả lụa**. Tên nguyên liệu có thể hiện trong mô tả ngắn khi chạm thẻ.
- Đánh dấu món có thể **Gắp mời** theo từng món. Dùng một miếng cá, lát thịt, miếng đậu hoặc ngọn rau nhỏ đưa vào bát. Tô canh, chén nước chấm và thố kho quẹt dành cho thao tác bày và dời.
- Gắn nhãn **Chay** theo biến thể thực tế trong game. Mâm chay dùng nước tương, món đậu, rau và canh nấu với nước dùng rau củ. Nếu rưới mỡ hành lên món chay, dùng biến thể hành phi với dầu thực vật và hiển thị tên **Dầu hành**.
- Có thể hiện gợi ý ghép món sau khi đặt, chẳng hạn bắp cải luộc với nước mắm trứng dằm, canh cua với cà pháo, hoặc bánh chưng với dưa hành. Chỉ gợi ý một lần mỗi mâm. [Mâm cơm mùa đông miền Bắc, VnExpress Cooking](https://vnexpress.net/doi-song-cooking-mam-com-mua-dong-mien-bac-4684613.html) · [Mâm cơm hè miền Bắc, VnExpress Cooking](https://vnexpress.net/doi-song-cooking-mam-com-he-dac-trung-mien-bac-4592992.html) · [Dưa hành ngày Tết, VnExpress Cooking](https://vnexpress.net/doi-song-cooking-cach-muoi-dua-hanh-truyen-thong-4842499.html)

## 5. Mô hình 3D, phông chữ và âm thanh

Tạo cảm giác một bộ đồ chơi bếp thu nhỏ với mô hình 3D cách điệu, tỷ lệ nhất quán và đủ chi tiết để nhận ra từng món. Ánh sáng chiều từ góc trên trái, bóng tiếp xúc mềm dưới chân bát. Giữ nền bàn ít tương phản để món ăn nổi bật. Dùng màu kem gạo `#FFF6E4`, chữ nâu `#402A20`, xanh lá chuối `#315D43` cho nút chính và đỏ gạch `#AB402B` cho điểm nhấn.

- Dùng lưới 3D cho phần thấy rõ khi xoay món. Cá kho có da, mặt cắt và thớ thịt. Đậu phụ có cạnh rán vàng. Canh khổ qua có vành gợn và nhân riêng. Bánh chưng và bánh tét có mặt cắt thể hiện lớp nếp, đậu và thịt. Dùng họa tiết bề mặt cho chi tiết nhỏ như vết xước nhôm, men sứ và vân tre.
- Dùng chung hình học cho các loại đĩa và tô giống nhau. Với cơm, rau lá, tỏi, hành và hạt tiêu lặp lại, gộp hình học hoặc dùng `InstancedMesh`. Mặt nước canh có màu theo món, vệt sáng nhẹ và các miếng rau nổi bằng hình khối. Tạo hiệu ứng bề mặt nước bằng vật liệu đơn giản để tiết kiệm chi phí render.
- Cho phép dựng tài nguyên bằng Blender và xuất GLB hoặc sinh hình học trực tiếp bằng Three.js. Mỗi món đi qua một mục trong danh mục, có mã tài nguyên, đường kính chiếm chỗ và tên điểm gắn cho gia vị hoặc miếng gắp nếu cần. Mô hình cần đặt gốc tọa độ ở tâm mặt đáy đồ đựng để mọi cỡ đĩa đều nằm đúng trên mâm.
- Dùng **Be Vietnam Pro** cho giao diện và chữ trong ảnh PNG, kèm phông hệ thống dự phòng. Ưu tiên lưu WOFF2 có đủ ký tự tiếng Việt và giấy phép trong dự án. Kiểm tra “Mời cả nhà!”, “Đũa tre” và “Canh bí đỏ đậu phộng” trên giao diện, nút bấm và ảnh xuất.
- Tạo âm riêng cho sứ chạm mâm, đũa khẽ chạm nhau và tiếng rắc hành. Có nút tắt âm. Khi thiết bị yêu cầu giảm chuyển động, rút gọn hiệu ứng bay và chuyển góc nhìn.

## 6. Khoảnh khắc mời cơm và sổ ảnh

Khi hoàn thành, hiển thị **một nhận xét cụ thể** dựa trên mâm thật. Nếu có lời mời, ưu tiên lời người chơi. Nếu chưa có, dùng cặp món hoặc cách sắp xếp để chọn câu phù hợp.

- Có cá kho và canh chua → *“Cá kho ăn với canh chua, nhớ xới thêm cơm nha.”*
- Có canh cua và cà pháo → *“Hôm nay có canh cua, cà pháo giòn ở bên cạnh.”*
- Có bánh chưng và dưa hành → *“Gắp thêm củ dưa hành ăn với miếng bánh chưng nhé.”*
- Chén chấm nằm trong một phần ba bán kính tính từ tâm → *“Chén chấm ở giữa, ai cũng tiện tay.”*
- Mặc định → *“Cơm nóng rồi, mình ăn thôi!”*

Để người chơi tự do bày mâm, bản đầu dùng lời nhận xét thay cho điểm số. Không xếp hạng mâm theo giá tiền, số món hay vùng miền.

Cho nhập tên bữa cơm tối đa 32 ký tự và lời nhắn tối đa 80 ký tự. Xuất **PNG 1080 × 1350 px** gồm trọn mâm, các chỗ ngồi, tên, ngày và lời nhắn nếu có. Kết xuất cảnh Three.js qua camera riêng cho khung ảnh. Ghép chữ sau khi phông đã tải. Ẩn toàn bộ nút điều khiển, viền chọn và thanh công cụ. Tự xuống dòng để giữ trọn dấu tiếng Việt. Có **Tải ảnh**, **Chia sẻ**, **Bày tiếp** và **Mâm mới**. Chỉ mở bảng chia sẻ khi người chơi bấm. Nếu thiết bị không hỗ trợ chia sẻ tệp, cho tải PNG.

**Sổ cơm nhà** lưu mâm đã hoàn thành qua backend Rust theo phiên ẩn danh trên thiết bị. Mỗi mục có ảnh nhỏ, tên, ngày và nút **Bày lại** để mở một bản sao chỉnh sửa được. Tự lưu riêng mâm đang làm dở trên thiết bị và đồng bộ nền khi có kết nối. Nếu lưu thất bại, giữ mâm đang mở, báo trạng thái ngắn gọn và vẫn cho tải ảnh.

## 7. Kiến trúc và yêu cầu triển khai

### Frontend React, TSX và Three.js

- Dùng Vite, React, TypeScript ở chế độ `strict` và Three.js qua React Three Fiber. Cấu hình build và khóa phiên bản các gói tương thích. Xây dựng khay món, hộp thoại, nút điều khiển và biểu mẫu bằng thành phần TSX có nhãn tiếng Việt. Tách cảnh bàn ăn, danh mục và trạng thái chỉnh sửa để thay đổi trong giao diện chỉ cập nhật phần cảnh liên quan.
- Dùng raycasting với vùng chạm đơn giản cho từng đĩa và mặt mâm. Chiếu tọa độ chuột hoặc chạm lên mặt mâm, dùng hình chiếu đáy đồ đựng để kiểm tra biên và va chạm. Bắt `pointerup`, `pointercancel` và xử lý mất focus để thao tác kéo luôn kết thúc đúng. Giữ cả luồng chạm chọn rồi chạm đích trên điện thoại.
- Lưu tọa độ theo tỉ lệ đường kính mâm. Một đĩa có mã riêng, mã loại món, tọa độ, góc xoay, cỡ và các gia vị trong hệ tọa độ riêng của đĩa. Bát mỗi chỗ ngồi lưu miếng được gắp. Mỗi thao tác hoàn tất ghi một bước hoàn tác. Chuyển động tạm thời khi kéo chạy trong cảnh Three.js và được chốt vào trạng thái React khi thả.
- Tự lưu bản nháp vào IndexedDB sau thao tác, kèm dữ liệu đang chờ gửi. Khi mở lại, phục hồi bản nháp nhanh từ thiết bị rồi đối chiếu phiên bản trên máy chủ. Dùng chung một trạng thái mâm cho trình bày mâm, màn kết quả và xuất PNG. Khi xuất ảnh, kết xuất một lần vào render target riêng để giữ nguyên kích thước canvas đang chơi.

### Backend Rust

- Dùng **Rust stable + Axum + Tokio**, `serde` cho JSON và **SQLite** qua SQLx. Có migration và seed thực cho 40 món cùng chín mâm gợi ý. Giữ mã món và phiên bản cấu trúc dữ liệu nhất quán giữa TSX, API và database. Frontend được phục vụ cùng origin với API khi build, dùng proxy Vite lúc phát triển. [Tài liệu Axum](https://docs.rs/axum/latest/axum/)
- Cung cấp `GET /api/catalog`, `GET /api/presets`, `GET /api/draft`, `PUT /api/draft`, `GET /api/meals`, `POST /api/meals`, `GET /api/meals/{id}` và `GET /health`. API danh mục trả mã món, nhóm và đường dẫn tài nguyên. API mâm lưu bố cục có cấu trúc, tên, lời mời và phiên bản dữ liệu để mở lại mâm trong Three.js.
- Dùng phiên ẩn danh qua cookie cùng origin. Mỗi phiên chỉ đọc và lưu được mâm của chính nó. Kiểm tra mã món, kích thước, tọa độ hữu hạn, số chỗ ngồi và giới hạn văn bản ở backend. Dùng mã bản nháp có phiên bản để phát hiện cập nhật cũ. Khi xung đột, giữ bản cục bộ để người chơi có thể khôi phục. Dùng mã mâm do client tạo để lần gửi lại sau lỗi mạng nhận về cùng một mâm.
- Lưu cục bộ và phản hồi thao tác trước, đồng bộ nền với khoảng chờ ngắn sau khi người chơi dừng chỉnh. Danh mục và mâm gợi ý có thể đọc từ bộ nhớ đệm trong lần mở tiếp theo. Xử lý mất kết nối và thử lại mà không chặn đặt món hay xuất ảnh. Dùng SQLite cho bố cục và thông tin mâm. Tạo và lưu ảnh xem trước ở trình duyệt theo nhu cầu.

## 8. Hiệu năng 3D trên điện thoại

- Render theo yêu cầu với `frameloop="demand"`. Trong lúc kéo, chuyển camera hoặc chạy hiệu ứng, yêu cầu render đến khi kết thúc chuyển động. Tạm dừng hiệu ứng khi tab ẩn. Dùng chung hình học, vật liệu và texture đã tải giữa các đĩa cùng loại. Giải phóng tài nguyên GPU khi thay cảnh hoặc xóa cache. [Tài liệu tối ưu React Three Fiber](https://r3f.docs.pmnd.rs/advanced/scaling-performance)
- Tải cảnh mâm, bát đũa và mô hình của nhóm đầu đủ để chơi ngay. Hiện danh mục bằng ảnh WebP nhỏ. Tải mô hình còn lại theo nhóm hoặc theo lựa chọn. Dùng GLB nén Meshopt và texture KTX2 nếu có lợi sau khi đo trên thiết bị đích. Cache asset có tên theo nội dung để lần sau mở nhanh hơn. Nếu WebGL mất kết nối với GPU, giữ bản nháp và cho khôi phục cảnh. [Tài liệu Three.js](https://threejs.org/docs/)
- Hạ chất lượng theo thời gian dựng khung hình thực tế, có khoảng trễ để chất lượng không đổi liên tục. Trên điện thoại, bắt đầu với DPR tối đa 1,5. Khi cần, giảm DPR về 1, dùng bóng tiếp xúc đơn giản hơn và giảm mật độ chi tiết trang trí. Giữ ổn định vùng chạm, kích thước món và bố cục khi chất lượng thay đổi.
- Đo trên bản build với mâm sáu người, tám món và thao tác kéo liên tục trong 10 giây. Mục tiêu đạt gần **60 FPS** trên máy tầm trung. Ở chế độ chất lượng thấp, mục tiêu **p95 thời gian mỗi khung ≤ 33,3 ms** trên thiết bị cấu hình yếu dùng để thử. Ghi lại thiết bị, trình duyệt, FPS, p95, số draw call, dung lượng tải tới lúc đặt được món đầu và kết quả đo thực tế. Nếu trượt mục tiêu, tìm phần tốn chi phí đo được và tối ưu trước khi bàn giao.

## 9. Kiểm tra và bàn giao

Trước khi bàn giao, chạy thử và báo rõ kết quả từng việc sau.

- [ ] Ở 360 × 800 và 1366 × 768, đặt được món đầu tiên sau hai lần chạm, không phải cuộn cả trang.
- [ ] Mở được cả chín mâm gợi ý. Tất cả món trong mâm mẫu có hình và đặt vừa. Đổi số người, đổi chất liệu mâm và đổi kích thước cửa sổ vẫn giữ bố cục.
- [ ] Mâm chay lên đúng biến thể. Chén chấm và tô canh giữ nguyên khi thao tác **Gắp mời**.
- [ ] Đặt hai đĩa giống nhau, rắc hành lên một đĩa, kéo đi rồi hoàn tác. Hành luôn đi đúng đĩa.
- [ ] Gắp mời, nhập lời nhắn có dấu, hoàn thành, tải PNG và đối chiếu với ảnh xem trước. Chơi lại được cả khi bỏ qua bước gắp.
- [ ] Tải lại trang vẫn mở được mâm đang dọn. Sửa bản sao từ sổ ảnh không làm thay đổi bản cũ.
- [ ] Ngắt API giữa lượt, tiếp tục bày và xuất ảnh. Kết nối lại để xác minh bản nháp được đồng bộ và lần gửi lại không tạo mục trùng trong sổ. Khởi động lại backend và kiểm tra dữ liệu đã lưu.
- [ ] Kiểm tra cả 40 món trong cảnh 3D và đo hiệu năng theo mục 8. Chạy kiểm thử trình duyệt cho desktop và viewport di động. Ghi rõ kết quả từ điện thoại thật và kết quả từ mô phỏng.

Bàn giao mã nguồn frontend TSX, backend Rust, tài nguyên 3D, migration và dữ liệu khởi tạo. Kèm README có lệnh chạy, build và kiểm thử, hai ảnh chụp giao diện điện thoại và máy tính, cùng một PNG mẫu tải từ chính trò chơi. Đính kèm kết quả đo độ mượt và ghi rõ thiết bị hoặc kịch bản chưa kiểm thử được.

## 10. Bố cục dự án trước khi viết mã

Dự án có hai phần triển khai. `frontend/` chạy giao diện và cảnh 3D trên trình duyệt. `backend/` chạy API, kiểm tra dữ liệu và lưu mâm. Cây dưới đây ghi các thư mục và vị trí tệp dự kiến. Khởi tạo Vite và Cargo trong đúng hai thư mục này ở bước viết mã.

```text
comviet/
├── PROMPT-MAM-COM-VIET.md
├── frontend/
│   ├── package.json
│   ├── vite.config.ts
│   ├── public/assets/
│   │   ├── models/                 # GLB cho bàn, mâm, bát đũa và món ăn
│   │   ├── thumbnails/             # Ảnh WebP của các mô hình
│   │   ├── fonts/                  # WOFF2 và giấy phép phông
│   │   └── audio/                  # Âm đặt bát, gắp món và rắc gia vị
│   ├── src/
│   │   ├── app/                    # main.tsx, App.tsx, bố cục và khởi tạo ứng dụng
│   │   ├── features/
│   │   │   ├── catalog/            # DishPicker.tsx, PresetPicker.tsx
│   │   │   ├── editor/             # MealEditor.tsx, EditorToolbar.tsx, mealState.ts
│   │   │   ├── result/             # MealResult.tsx, PhotoPreview.tsx
│   │   │   └── meal-book/          # MealBook.tsx, MealCard.tsx
│   │   ├── game/
│   │   │   ├── scene/              # TableScene.tsx, Tray.tsx, PlaceSetting.tsx, Dish.tsx
│   │   │   ├── models/             # Tải GLB, dùng chung lưới và vật liệu
│   │   │   ├── input/              # Raycasting, kéo thả và chiếu điểm chạm lên mâm
│   │   │   └── rendering/          # Camera, ánh sáng, chất lượng và render PNG
│   │   ├── data/
│   │   │   ├── api/                # API client và kiểu dữ liệu trao đổi
│   │   │   ├── storage/            # IndexedDB cho bản nháp và ảnh thu nhỏ
│   │   │   └── sync/               # Lưu nền, gửi lại, phục hồi khi xung đột
│   │   └── styles/                 # Phông tiếng Việt, màu và bố cục đáp ứng
│   └── tests/e2e/                  # Test luồng chơi trên desktop và mobile
└── backend/
    ├── Cargo.toml
    ├── migrations/                 # Lịch sử schema SQLite
    ├── seeds/                      # dishes.json và presets.json
    ├── src/
    │   ├── main.rs                 # Khởi động Axum, cấu hình và pool SQLite
    │   ├── http/
    │   │   ├── routes/             # catalog.rs, presets.rs, drafts.rs, meals.rs, health.rs
    │   │   ├── session.rs          # Tạo và đọc phiên ẩn danh từ cookie
    │   │   └── error.rs            # Ánh xạ lỗi thành mã HTTP và JSON
    │   ├── domain/                 # dish.rs, meal.rs và quy tắc dữ liệu
    │   ├── services/               # Tra danh mục, lưu nháp, lưu và mở mâm theo phiên
    │   └── db/                     # Câu truy vấn SQLite, migration và nạp seed
    └── tests/                      # Test API và dữ liệu lưu qua SQLite tạm
```

### Frontend sở hữu thao tác chơi

| Thành phần | Trách nhiệm |
| --- | --- |
| `app` | Mở thẳng vào bàn ăn, gắn khay món và màn kết quả, quản lý bố cục màn hình. |
| `features/catalog` | Hiển thị món theo nhóm, chọn món hoặc nạp mâm gợi ý. Đọc danh mục từ API qua `data/api`. |
| `features/editor` | Giữ trạng thái mâm đang bày và lịch sử hoàn tác. Xử lý quy tắc đặt, xoay, dời, đổi cỡ, gắp mời và rắc gia vị. |
| `features/result` | Nhập tên và lời mời, xem trước mâm, tải hoặc chia sẻ PNG. Gọi bộ render ảnh từ `game/rendering`. |
| `features/meal-book` | Liệt kê mâm đã lưu, mở ảnh và tạo bản sao để bày lại. |
| `game` | Vẽ mô hình, nhận vị trí tương tác và phát chuyển động. Nhận dữ liệu mâm từ editor và trả thao tác đã hoàn thành. Cảnh 3D dùng cùng một bố cục với ảnh xuất. |
| `data` | Gọi API, lưu cục bộ và đồng bộ. Mỗi lần kéo chỉ gửi dữ liệu sau khi thao tác hoàn tất và đến lượt đồng bộ. |

### Backend sở hữu dữ liệu lưu lâu dài

| Thành phần | Trách nhiệm |
| --- | --- |
| `http` | Nhận yêu cầu, đọc phiên ẩn danh, chuyển JSON sang kiểu Rust và trả lỗi theo API. |
| `domain` | Định nghĩa mã món, bản nháp, mâm đã lưu và quy tắc dữ liệu như số chỗ ngồi, biên tọa độ và giới hạn văn bản. |
| `services` | Ghép các bước của một yêu cầu. Kiểm tra mâm thuộc đúng phiên, kiểm tra phiên bản bản nháp và xử lý lần gửi trùng. |
| `db` | Thực hiện truy vấn SQLite và giao dịch. Mỗi truy vấn mâm cá nhân nhận cả mã mâm lẫn mã phiên. |
| `migrations` và `seeds` | Khởi tạo schema và nạp một bộ danh mục gốc gồm 40 món, chín mâm gợi ý. Mỗi lần nạp lại cập nhật theo mã ổn định. |

### Ranh giới hai bên

- Dòng dữ liệu danh mục đi từ `backend/seeds` qua SQLite và `GET /api/catalog` đến khay món TSX. Mỗi món có mã và khóa tài nguyên. Frontend dùng khóa đó để tải GLB hoặc dựng mô hình bằng mã.
- Khi người chơi đặt món, `game/input` trả vị trí trên mâm cho `features/editor`. Editor cập nhật cảnh ngay và ghi bản nháp cục bộ. `data/sync` gọi `PUT /api/draft` sau một khoảng chờ ngắn. Backend luôn kiểm tra phiên bản trước khi ghi.
- Khi hoàn thành, `features/result` tạo PNG từ cảnh 3D. `POST /api/meals` lưu bản chụp **dữ liệu bố cục**, tên, lời mời và ngày. Khi **Bày lại**, frontend tải bố cục từ API và tạo một bản nháp riêng.

Khi bắt đầu triển khai, chạy thử một luồng hoàn chỉnh với một món 3D có thể đặt và kéo. Lấy món qua API danh mục Rust, lưu bản nháp rồi mở lại. Dùng kết quả đó để chốt kiểu dữ liệu giữa hai bên trước khi dựng đủ 40 món và các màn còn lại.

## 11. Phân công subagent khi triển khai

Được dùng subagent cho các phần việc độc lập. Chọn số lượng theo khối lượng công việc và số lượt chạy đồng thời mà phiên hỗ trợ. Nếu còn việc và hết chỗ chạy song song, xếp các phần sau khi hoàn thành phần trước. Có thể gộp vai trò nếu phạm vi nhỏ hoặc giao lại công việc cho agent đang rảnh.

Agent chính chốt hợp đồng API, mã món, cấu trúc dữ liệu mâm và cách chạy dự án. Khi giao việc, ghi rõ phạm vi tệp, phần phụ thuộc và tiêu chí bàn giao. Nếu một tệp phải qua tay nhiều agent, giao cho một người sửa tại một thời điểm. Mọi thay đổi hợp đồng API và định dạng dữ liệu cần được báo cho các phần phụ thuộc trước khi tích hợp.

| Phần việc | Trách nhiệm và phạm vi |
| --- | --- |
| **Giao diện TSX** | Bố cục điện thoại và máy tính, khay món, nút điều khiển, màn kết quả và sổ mâm. Phụ trách `frontend/src/app`, `features` và `styles`. |
| **Tương tác Three.js** | Dựng cảnh, camera, nhận chạm, kéo thả, gắp mời, quản lý chất lượng và kết xuất PNG. Phụ trách `frontend/src/game`. |
| **Tài nguyên 3D và ảnh món** | Tạo mô hình 40 món và đồ đựng, kết xuất ảnh thẻ, kiểm kích cỡ và dung lượng. Phụ trách `frontend/public/assets`. Có thể chia tiếp theo nhóm món nếu mỗi agent phụ trách tài nguyên riêng. |
| **Backend Rust** | Dựng Axum, SQLite, API, phiên ẩn danh và migration. Phụ trách mã nguồn trong `backend/src`, `backend/migrations` và `backend/tests`. |
| **Danh mục và mâm gợi ý** | Chuẩn bị dữ liệu 40 món và chín mâm, kiểm mã món, đường dẫn asset, biến thể chay và bố cục. Phụ trách `backend/seeds`, phối hợp với người dựng tài nguyên 3D. |
| **Dữ liệu frontend** | Viết API client, IndexedDB và lưu nền. Phụ trách `frontend/src/data`, đối chiếu hợp đồng với backend và luồng lưu của editor. |
| **Kiểm thử và hiệu năng** | Kiểm tra luồng bàn ăn, đồng bộ, xuất ảnh, giao diện trên thiết bị nhỏ và độ mượt. Phụ trách `frontend/tests`, ghi rõ thiết bị và kết quả đo. |

Chạy frontend, Three.js và backend song song sau khi thống nhất hợp đồng ban đầu. Tích hợp sớm một lượt chọn món, bày mâm và lưu nháp. Sau khi luồng này chạy được, tăng tốc làm danh mục và tài nguyên theo nhóm. Agent chính tích hợp các phần, tự chạy lại các kiểm tra ở mục 9 và đối chiếu kết quả với tiêu chí bàn giao.
