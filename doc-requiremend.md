tôi cần crawl data của trang web AppMagic theo từng sản phẩm
kèm theo dựng web xem list data đã crawl
data gồm: thông tin sản phẩm, thông tin doanh thu tài khoản, danh sách ads, chi tiết thông tin phân tích 1 ads

lưu lại toàn bộ data API ra file Json, mỗi sản phẩm để một thư mục riêng, với data ads cần tải video/ ảnh preview lưu vào folder riêng từng app đặt tên file theo ID trong API

flow như sau
- call API 1 lấy thông tin united_application_id sau đó sử dụng để call các API khác
- Thông tin ads cần tải video + ảnh preview từng ads về

danh sách API
1. search ID sản phẩm
curl 'https://appmagic.rocks/api/v2/united-applications/search-by-ids' \
  -H 'accept: application/json, text/plain, */*' \
  -H 'accept-language: vi' \
  -H 'authorization: Bearer M9O72Zgk4fLtlBVJUUPtCq9NiMnrYFOO' \
  -H 'baggage: sentry-environment=appmagic.rocks,sentry-release=ac838fc68ef756dae412b9fb8e53087cbbeb03b3,sentry-public_key=7eecf182752768632317dc3761a5875e,sentry-trace_id=d359347eb89c4ee7a9da34a76367bca4,sentry-sampled=false,sentry-sample_rand=0.49607464968108006,sentry-sample_rate=0.1' \
  -H 'content-language: en' \
  -H 'content-type: application/json' \
  -b 'hubspotutk=be933a6f09c795521f748c234b431cc5; __hssrc=1; dashly_device_guid=299a1983-b456-47b9-a524-6179b4a8d70c; dashly_realtime_services_transport=wss; dashly_uid=2130052904524972416; dashly_auth_token=user.2130052904524972416.7830-e4dd41f4662c0285e8163b41d6e.4bcbfb7076f941f69430041654773028fa116f8772181f3b; dashly_realtime_services_key=; dashly_hide_all_unread_popups=true; __hstc=10712811.be933a6f09c795521f748c234b431cc5.1778031400883.1778558111365.1778568047002.6; _csrf=8a474b372dfe50ed0702dd8b975a2d95e03802631feb30157e58ffe80f59fda3a%3A2%3A%7Bi%3A0%3Bs%3A5%3A%22_csrf%22%3Bi%3A1%3Bs%3A32%3A%22KNKR8_UxVXbbpaYHsR7nakuAJkUpLi72%22%3B%7D; __hssc=10712811.11.1778568047002; dashly_session=ncvzldcajsmdaa4st010hb36ed76jegf; dashly_session_started=1; dashly_jwt_access=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdHQiOiJhY2Nlc3MiLCJleHAiOjE3Nzg1NzMyMzUsImlhdCI6MTc3ODU2OTYzNSwianRpIjoiY2I1N2U3MmMyM2I1NDgzNGE4YmQ5YjBhNDI4MTkzODYiLCJhY3QiOiJ3ZWJfdXNlciIsInJvbGVzIjpbInVzZXIuJGFwcF9pZDo3ODMwLiR1c2VyX2lkOjIyMzA3MjcxNzAzMzI4MTk5OTciLCJ1c2VyLiRhcHBfaWQ6NzgzMC4kdXNlcl9pZDoyMTMwMDUyOTA0NTI0OTcyNDE2IiwidXNlci4kYXBwX2lkOjc4MzAuJHVzZXJfaWQ6MjE2MDY4NjI4MTc5NTgzMDY2MyIsInVzZXIuJGFwcF9pZDo3ODMwLiR1c2VyX2lkOjIxMzAzOTc0OTM2Njg2MTA5MTMiXSwiYXBwX2lkIjo3ODMwLCJ1c2VyX2lkIjoyMTMwMDUyOTA0NTI0OTcyNDE2fQ.rDwAWMIl0SwZjhD4XFKVNBUp5ocQMDtQF7bFg3ZdnPI' \
  -H 'origin: https://appmagic.rocks' \
  -H 'priority: u=1, i' \
  -H 'referer: https://appmagic.rocks/iphone/speak-and-learn-english-learna/6478287397' \
  -H 'sec-ch-ua: "Chromium";v="146", "Not-A.Brand";v="24", "Google Chrome";v="146"' \
  -H 'sec-ch-ua-mobile: ?0' \
  -H 'sec-ch-ua-platform: "macOS"' \
  -H 'sec-fetch-dest: empty' \
  -H 'sec-fetch-mode: cors' \
  -H 'sec-fetch-site: same-origin' \
  -H 'sentry-trace: d359347eb89c4ee7a9da34a76367bca4-ba57d6644e3433b4-0' \
  -H 'user-agent: Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36' \
  -H 'x-client-fingerprint: ce3ca9a7f1cfaad35d0674548507ea26' \
  --data-raw '{"ids":[{"store":2,"store_application_id":"6478287397"}]}'

  2. thông tin sản phẩm
  curl 'https://appmagic.rocks/api/v2/applications/app-info' \
  -H 'accept: application/json, text/plain, */*' \
  -H 'accept-language: vi' \
  -H 'authorization: Bearer M9O72Zgk4fLtlBVJUUPtCq9NiMnrYFOO' \
  -H 'baggage: sentry-environment=appmagic.rocks,sentry-release=ac838fc68ef756dae412b9fb8e53087cbbeb03b3,sentry-public_key=7eecf182752768632317dc3761a5875e,sentry-trace_id=d359347eb89c4ee7a9da34a76367bca4,sentry-sampled=false,sentry-sample_rand=0.49607464968108006,sentry-sample_rate=0.1' \
  -H 'content-language: en' \
  -H 'content-type: application/json' \
  -b 'hubspotutk=be933a6f09c795521f748c234b431cc5; __hssrc=1; dashly_device_guid=299a1983-b456-47b9-a524-6179b4a8d70c; dashly_realtime_services_transport=wss; dashly_uid=2130052904524972416; dashly_auth_token=user.2130052904524972416.7830-e4dd41f4662c0285e8163b41d6e.4bcbfb7076f941f69430041654773028fa116f8772181f3b; dashly_realtime_services_key=; dashly_hide_all_unread_popups=true; __hstc=10712811.be933a6f09c795521f748c234b431cc5.1778031400883.1778558111365.1778568047002.6; _csrf=8a474b372dfe50ed0702dd8b975a2d95e03802631feb30157e58ffe80f59fda3a%3A2%3A%7Bi%3A0%3Bs%3A5%3A%22_csrf%22%3Bi%3A1%3Bs%3A32%3A%22KNKR8_UxVXbbpaYHsR7nakuAJkUpLi72%22%3B%7D; __hssc=10712811.11.1778568047002; dashly_session=ncvzldcajsmdaa4st010hb36ed76jegf; dashly_session_started=1' \
  -H 'origin: https://appmagic.rocks' \
  -H 'priority: u=1, i' \
  -H 'referer: https://appmagic.rocks/iphone/speak-and-learn-english-learna/6478287397' \
  -H 'sec-ch-ua: "Chromium";v="146", "Not-A.Brand";v="24", "Google Chrome";v="146"' \
  -H 'sec-ch-ua-mobile: ?0' \
  -H 'sec-ch-ua-platform: "macOS"' \
  -H 'sec-fetch-dest: empty' \
  -H 'sec-fetch-mode: cors' \
  -H 'sec-fetch-site: same-origin' \
  -H 'sentry-trace: d359347eb89c4ee7a9da34a76367bca4-96c30a3d968f09f1-0' \
  -H 'user-agent: Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36' \
  -H 'x-client-fingerprint: ce3ca9a7f1cfaad35d0674548507ea26' \
  --data-raw '{"store":2,"storeApplicationID":"6478287397","country":"US"}'

curl 'https://appmagic.rocks/api/v2/similarity/app-info' \
  -H 'accept: application/json, text/plain, */*' \
  -H 'accept-language: vi' \
  -H 'authorization: Bearer M9O72Zgk4fLtlBVJUUPtCq9NiMnrYFOO' \
  -H 'baggage: sentry-environment=appmagic.rocks,sentry-release=ac838fc68ef756dae412b9fb8e53087cbbeb03b3,sentry-public_key=7eecf182752768632317dc3761a5875e,sentry-trace_id=d359347eb89c4ee7a9da34a76367bca4,sentry-sampled=false,sentry-sample_rand=0.49607464968108006,sentry-sample_rate=0.1' \
  -H 'content-language: en' \
  -H 'content-type: application/json' \
  -b 'hubspotutk=be933a6f09c795521f748c234b431cc5; __hssrc=1; dashly_device_guid=299a1983-b456-47b9-a524-6179b4a8d70c; dashly_realtime_services_transport=wss; dashly_uid=2130052904524972416; dashly_auth_token=user.2130052904524972416.7830-e4dd41f4662c0285e8163b41d6e.4bcbfb7076f941f69430041654773028fa116f8772181f3b; dashly_realtime_services_key=; dashly_hide_all_unread_popups=true; __hstc=10712811.be933a6f09c795521f748c234b431cc5.1778031400883.1778558111365.1778568047002.6; _csrf=8a474b372dfe50ed0702dd8b975a2d95e03802631feb30157e58ffe80f59fda3a%3A2%3A%7Bi%3A0%3Bs%3A5%3A%22_csrf%22%3Bi%3A1%3Bs%3A32%3A%22KNKR8_UxVXbbpaYHsR7nakuAJkUpLi72%22%3B%7D; __hssc=10712811.11.1778568047002; dashly_session=ncvzldcajsmdaa4st010hb36ed76jegf; dashly_session_started=1' \
  -H 'origin: https://appmagic.rocks' \
  -H 'priority: u=1, i' \
  -H 'referer: https://appmagic.rocks/iphone/speak-and-learn-english-learna/6478287397' \
  -H 'sec-ch-ua: "Chromium";v="146", "Not-A.Brand";v="24", "Google Chrome";v="146"' \
  -H 'sec-ch-ua-mobile: ?0' \
  -H 'sec-ch-ua-platform: "macOS"' \
  -H 'sec-fetch-dest: empty' \
  -H 'sec-fetch-mode: cors' \
  -H 'sec-fetch-site: same-origin' \
  -H 'sentry-trace: d359347eb89c4ee7a9da34a76367bca4-918a24aa6909e2d3-0' \
  -H 'user-agent: Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36' \
  -H 'x-client-fingerprint: ce3ca9a7f1cfaad35d0674548507ea26' \
  --data-raw '{"id":"com.codeway.aitutor"}'
  
  3. doanh thu lượt tải
  curl 'https://appmagic.rocks/api/v2/united-applications/data-countries?united_application_id=15911760' \
  -H 'accept: application/json, text/plain, */*' \
  -H 'accept-language: vi' \
  -H 'authorization: Bearer M9O72Zgk4fLtlBVJUUPtCq9NiMnrYFOO' \
  -H 'baggage: sentry-environment=appmagic.rocks,sentry-release=ac838fc68ef756dae412b9fb8e53087cbbeb03b3,sentry-public_key=7eecf182752768632317dc3761a5875e,sentry-trace_id=d359347eb89c4ee7a9da34a76367bca4,sentry-sampled=false,sentry-sample_rand=0.49607464968108006,sentry-sample_rate=0.1' \
  -H 'content-language: en' \
  -b 'hubspotutk=be933a6f09c795521f748c234b431cc5; __hssrc=1; dashly_device_guid=299a1983-b456-47b9-a524-6179b4a8d70c; dashly_realtime_services_transport=wss; dashly_uid=2130052904524972416; dashly_auth_token=user.2130052904524972416.7830-e4dd41f4662c0285e8163b41d6e.4bcbfb7076f941f69430041654773028fa116f8772181f3b; dashly_realtime_services_key=; dashly_hide_all_unread_popups=true; __hstc=10712811.be933a6f09c795521f748c234b431cc5.1778031400883.1778558111365.1778568047002.6; _csrf=8a474b372dfe50ed0702dd8b975a2d95e03802631feb30157e58ffe80f59fda3a%3A2%3A%7Bi%3A0%3Bs%3A5%3A%22_csrf%22%3Bi%3A1%3Bs%3A32%3A%22KNKR8_UxVXbbpaYHsR7nakuAJkUpLi72%22%3B%7D; __hssc=10712811.11.1778568047002; dashly_session=ncvzldcajsmdaa4st010hb36ed76jegf; dashly_session_started=1' \
  -H 'priority: u=1, i' \
  -H 'referer: https://appmagic.rocks/iphone/speak-and-learn-english-learna/6478287397' \
  -H 'sec-ch-ua: "Chromium";v="146", "Not-A.Brand";v="24", "Google Chrome";v="146"' \
  -H 'sec-ch-ua-mobile: ?0' \
  -H 'sec-ch-ua-platform: "macOS"' \
  -H 'sec-fetch-dest: empty' \
  -H 'sec-fetch-mode: cors' \
  -H 'sec-fetch-site: same-origin' \
  -H 'sentry-trace: d359347eb89c4ee7a9da34a76367bca4-8a8f2e80ea45be7b-0' \
  -H 'user-agent: Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36' \
  -H 'x-client-fingerprint: ce3ca9a7f1cfaad35d0674548507ea26'

  4. danh sách bài chạy quảng cáo
  curl 'https://appmagic.rocks/api/v2/dmint/tops/creativeInfos?aggregation=day&dateTo=2026-05-10&dateFrom=2026-02-10&country=WW&offset=0&scoreMetric=impression&count=100&sort=score&appIds=6478287397&appIds=com.codeway.aitutor' \
  -H 'accept: application/json, text/plain, */*' \
  -H 'accept-language: vi' \
  -H 'authorization: Bearer M9O72Zgk4fLtlBVJUUPtCq9NiMnrYFOO' \
  -H 'baggage: sentry-environment=appmagic.rocks,sentry-release=ac838fc68ef756dae412b9fb8e53087cbbeb03b3,sentry-public_key=7eecf182752768632317dc3761a5875e,sentry-trace_id=800e991a7fe247c6adc19c9598628cd1,sentry-sampled=false,sentry-sample_rand=0.4160011368910469,sentry-sample_rate=0.1' \
  -H 'content-language: en' \
  -b 'hubspotutk=be933a6f09c795521f748c234b431cc5; __hssrc=1; dashly_device_guid=299a1983-b456-47b9-a524-6179b4a8d70c; dashly_realtime_services_transport=wss; dashly_uid=2130052904524972416; dashly_auth_token=user.2130052904524972416.7830-e4dd41f4662c0285e8163b41d6e.4bcbfb7076f941f69430041654773028fa116f8772181f3b; dashly_realtime_services_key=; dashly_hide_all_unread_popups=true; __hstc=10712811.be933a6f09c795521f748c234b431cc5.1778031400883.1778558111365.1778568047002.6; _csrf=8a474b372dfe50ed0702dd8b975a2d95e03802631feb30157e58ffe80f59fda3a%3A2%3A%7Bi%3A0%3Bs%3A5%3A%22_csrf%22%3Bi%3A1%3Bs%3A32%3A%22KNKR8_UxVXbbpaYHsR7nakuAJkUpLi72%22%3B%7D; dashly_session=ncvzldcajsmdaa4st010hb36ed76jegf; __hssc=10712811.12.1778568047002; dashly_session_started=1' \
  -H 'priority: u=1, i' \
  -H 'referer: https://appmagic.rocks/ad-intelligence?appId=2_6478287397' \
  -H 'sec-ch-ua: "Chromium";v="146", "Not-A.Brand";v="24", "Google Chrome";v="146"' \
  -H 'sec-ch-ua-mobile: ?0' \
  -H 'sec-ch-ua-platform: "macOS"' \
  -H 'sec-fetch-dest: empty' \
  -H 'sec-fetch-mode: cors' \
  -H 'sec-fetch-site: same-origin' \
  -H 'sentry-trace: 800e991a7fe247c6adc19c9598628cd1-bb8f023a34b24fc1-0' \
  -H 'user-agent: Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36' \
  -H 'x-client-fingerprint: ce3ca9a7f1cfaad35d0674548507ea26'

  5. Chi tiết phân tích thông tin 1 quảng cáo
  curl 'https://appmagic.rocks/api/v2/dmint/creatives?id=5d44b07e-553b-4226-abad-9c7edf959e5b&country=WW&scoreMetric=impression' \
  -H 'accept: application/json, text/plain, */*' \
  -H 'accept-language: vi' \
  -H 'authorization: Bearer M9O72Zgk4fLtlBVJUUPtCq9NiMnrYFOO' \
  -H 'baggage: sentry-environment=appmagic.rocks,sentry-release=ac838fc68ef756dae412b9fb8e53087cbbeb03b3,sentry-public_key=7eecf182752768632317dc3761a5875e,sentry-trace_id=800e991a7fe247c6adc19c9598628cd1,sentry-sampled=false,sentry-sample_rand=0.4160011368910469,sentry-sample_rate=0.1' \
  -H 'content-language: en' \
  -b 'hubspotutk=be933a6f09c795521f748c234b431cc5; __hssrc=1; dashly_device_guid=299a1983-b456-47b9-a524-6179b4a8d70c; dashly_realtime_services_transport=wss; dashly_uid=2130052904524972416; dashly_auth_token=user.2130052904524972416.7830-e4dd41f4662c0285e8163b41d6e.4bcbfb7076f941f69430041654773028fa116f8772181f3b; dashly_realtime_services_key=; dashly_hide_all_unread_popups=true; __hstc=10712811.be933a6f09c795521f748c234b431cc5.1778031400883.1778558111365.1778568047002.6; _csrf=8a474b372dfe50ed0702dd8b975a2d95e03802631feb30157e58ffe80f59fda3a%3A2%3A%7Bi%3A0%3Bs%3A5%3A%22_csrf%22%3Bi%3A1%3Bs%3A32%3A%22KNKR8_UxVXbbpaYHsR7nakuAJkUpLi72%22%3B%7D; dashly_session=ncvzldcajsmdaa4st010hb36ed76jegf; __hssc=10712811.12.1778568047002; dashly_session_started=1' \
  -H 'priority: u=1, i' \
  -H 'referer: https://appmagic.rocks/ad-intelligence?appId=2_6478287397&creative=5d44b07e-553b-4226-abad-9c7edf959e5b' \
  -H 'sec-ch-ua: "Chromium";v="146", "Not-A.Brand";v="24", "Google Chrome";v="146"' \
  -H 'sec-ch-ua-mobile: ?0' \
  -H 'sec-ch-ua-platform: "macOS"' \
  -H 'sec-fetch-dest: empty' \
  -H 'sec-fetch-mode: cors' \
  -H 'sec-fetch-site: same-origin' \
  -H 'sentry-trace: 800e991a7fe247c6adc19c9598628cd1-9a9548ee0ddf0aca-0' \
  -H 'user-agent: Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36' \
  -H 'x-client-fingerprint: ce3ca9a7f1cfaad35d0674548507ea26'


  Danh sách các app cần crawl:

  https://appmagic.rocks/iphone/speak-and-learn-english-learna/6478287397
https://appmagic.rocks/google-play/fluently-ai-english-tutor/app.getfluently.app/competitors
https://appmagic.rocks/google-play/praktika-ai-language-tutor/ai.praktika.android
https://appmagic.rocks/iphone/epop-learn-real-life-english/1460766549
https://appmagic.rocks/iphone/speak-language-learning/1286609883
https://appmagic.rocks/iphone/duolingo-language-lessons/570060128
https://appmagic.rocks/iphone/pimsleur-or-language-learning/1405735469
https://appmagic.rocks/iphone/babbel-language-learning/829587759