# Tự đồng bộ SEO Google Sheets → Firestore

Workflow nhập bản nháp hiện chạy thủ công qua GitHub Actions; V5 mặc định dry-run. Đọc sheet SEO chính (`Trang tính1`) và chuyển những hàng có `Trạng thái = Chờ duyệt` thành các bài **draft** trong collection `articles`. Nhập cả bốn ngôn ngữ VI/EN/ZH/KO. Không tự xuất bản.

## Cần cấu hình trước lần chạy đầu
1. Dùng một **Google Cloud service account** được quyền *đọc* bảng Google Sheets SEO chính và quyền ghi collection `articles` vào đúng Firebase/Google Cloud project. Tránh dùng tài khoản chủ sở hữu và chỉ cấp các quyền cần thiết.
2. Vào **GitHub repository → Settings → Secrets and variables → Actions** tạo ba repository secrets:
   - `SEO_SYNC_SERVICE_ACCOUNT`: nội dung JSON service account (không commit lên GitHub).
   - `SEO_SHEET_ID`: ID bảng chính (không phải bảng Cần chỉnh sửa).
   - `FIREBASE_PROJECT_ID`: Project ID của Firebase đang được `admin.html` sử dụng.
3. Chia sẻ bảng SEO chính cho email service account với vai trò Viewer.
4. Mở **Actions → Sync approved-for-review SEO articles to Firestore drafts → Run workflow**, sau đó kiểm tra log và trang quản trị. Chỉ khi kiểm thử đạt mới để lịch tự chạy.

## Quy tắc an toàn
- Chỉ đọc bài `Chờ duyệt`; không xóa hoặc sửa Google Sheets.
- Không thay đổi bài Firestore có `status = published`.
- Đồng bộ lặp lại không tạo bài trùng theo từ khóa/ngôn ngữ; ưu tiên tái sử dụng bản nháp trước đó.
- Nếu nhiều bài Firestore trùng từ khóa/ngôn ngữ, hoặc tiêu đề bảng sai, dừng và báo lỗi thay vì ghi bừa.
- Không cấp quyền ghi Firestore cho JavaScript công khai trên GitHub Pages.
- Đây là đồng bộ Google Sheets → bản nháp Firestore; **chưa phải** tự xuất bản lên website. Nên xác nhận quy tắc duyệt bài trước khi bật tự xuất bản.

## Lưu ý tích hợp
`admin.html` hiện lưu bài trong collection `articles` với các trường `lang,title,slug,keyword,seoTitle,meta,content,status`. Script dùng đúng bộ trường đó để các bản nháp xuất hiện trong trang quản trị. Nếu hiện tại có bài nhập tay có từ khóa khác chính tả, cần rà soát một lần để tránh bài nội dung tương tự.


## V5 – hoàn thiện phần xuất bản tĩnh (chưa kích hoạt)
- Giữ nguyên V4 n8n, bảng chính, bảng Cần chỉnh sửa và Firebase. Không tự ghi đè bài đã đăng.
- Nhánh test chuẩn hóa domain, giữ sitemap hiện có, kiểm tra 4 ngôn ngữ và điểm 85–100.
- Workflow `SEO static pages from existing Google Sheet (opt-in)` đọc cùng sheet và các bài Firestore đã published để chống trùng; tạo nhóm 4 trang HTML tĩnh, canonical/hreflang, ảnh xe tham khảo sẵn có, danh mục và sitemap trong một Git commit. Không ghi Google Sheets/Firestore, không gọi OpenAI thêm.
- Mỗi lần chạy tối đa 2 chủ đề, không phải hạn mức chi phí theo ngày. Mặc định chỉ chọn trạng thái Đã duyệt. Chỉ sau khi chủ website xác nhận quy tắc kiểm duyệt mới cân nhắc bật `SEO_V5_QUALITY_GATE=enabled` để nhận Chờ duyệt đạt kiểm tra kỹ thuật.
- Sau khi chủ website duyệt và merge, chạy thủ công với publish=false để xem kế hoạch thay đổi bằng dữ liệu thật. Không đẩy file lên main ở chế độ preview.
- Lịch 09:35 VN (02:35 UTC) chỉ có hiệu lực khi đặt repository variable `SEO_V5_AUTO_PUBLISH=enabled`. Khi chưa có biến này, không tự chạy xuất bản.
- Xuất bản cần thêm secret `SEO_PUBLISH_TOKEN` là token giới hạn repo, quyền Contents write, do chủ website quản lý. Không dùng GITHUB_TOKEN cho push xuất bản vì GitHub Pages từ nhánh không build từ push bằng token đó. Không đưa token vào chat hay commit. Xác nhận Pages đang publish từ main và kiểm tra deployment đầu tiên.
- Sau khi preview đạt, thử một lần có chủ website phê duyệt, đối chiếu 4 trang thực tế, sitemap, Cẩm nang và Google Search Console trước khi bật lịch.
- Các kiểm tra độ dài, cấu trúc, HTML an toàn, shingle gần trùng và điểm là kiểm tra kỹ thuật, không thay cho duyệt thông tin giá, địa danh, chất lượng dịch, hoặc kiểm chứng ngữ nghĩa. Hình ảnh dùng ảnh minh họa có sẵn, không tạo ảnh bằng AI. Chưa kiểm chứng nhật ký n8n thực tế, quyền secrets hoặc lập chỉ mục Google.
