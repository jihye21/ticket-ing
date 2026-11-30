import http from 'k6/http';
import { check, sleep } from 'k6';

export let options = {
  scenarios: {
    queue_spike_test: {
      executor: 'per-vu-iterations',
      vus: 50,
      iterations: 20,
      maxDuration: '30s',
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<500'],
  },
};

export default function () {
  let uniqueUserId = (__VU * 1000) + __ITER;

  let res = http.post(
    `http://localhost:8080/api/queue/join?eventId=event01&userId=${uniqueUserId}`
  );

  // 200이 아닐 경우 에러 원인을 출력
  if (res.status !== 200 && __ITER === 0 && __VU === 1) {
    console.log(`Error Status: ${res.status}, Body: ${res.body}`);
  }

  check(res, {
    'status is 200': (r) => r.status === 200,
  });

  sleep(0.1);
}
