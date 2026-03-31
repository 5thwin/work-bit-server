import { useState, useEffect, useCallback } from 'react'; // useCallback 추가!
import { handleDelete } from './api/delete';
import { success } from '../node_modules/zod/v4/mini/schemas';

interface WorkLog {
  _id: string;
  content: string;
  category: string;
  createdAt: string;
}

function App() {
  const [logs, setLogs] = useState<WorkLog[]>([]);
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('#테스트');

  // 1. useCallback으로 함수를 감싸서 메모이제이션
  const fetchLogs = useCallback(async () => {
    try {
      const res = await fetch('http://localhost:3000/logs');
      const json = await res.json();
      if (json.success) setLogs(json.data);
    } catch (error) {
      console.error('데이터를 불러오지 못했습니다.', error);
    }
  }, []); // 의존성 배열을 비워두면 컴포넌트가 처음 마운트될 때 한 번만 생성됨

  // 2. useEffect의 의존성 배열에 fetchLogs 추가
  useEffect(() => {
    const fetchInitialLogs = async () => {
      try {
        const res = await fetch('http://localhost:3000/logs');
        const json = await res.json();
        if (json.success) setLogs(json.data);
      } catch (error) {
        console.error('데이터를 불러오지 못했습니다.', error);
      }
    }
    fetchInitialLogs();
  }, []);

  // ... (아래 handleSubmit과 return 부분은 기존과 동일해!)
  // 2. 데이터 저장하기 (POST API)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content) return;

    try {
      const res = await fetch('http://localhost:3000/logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content, category }),
      });

      const json = await res.json();
      if (json.success) {
        setContent(''); // 입력창 초기화
        fetchLogs(); // 목록 새로고침
      }
    } catch (error) {
      console.error('데이터 저장 실패:', error);
    }
  };

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', padding: '2rem' }}>
      <h1>Work-Bit 📝</h1>

      {/* 입력 폼 */}
      <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '8px', marginBottom: '2rem' }}>
        <input
          type="text"
          placeholder="예: JTI-4000W 펌웨어 테스트 셋업 완료"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          style={{ flex: 1, padding: '8px' }}
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)} style={{ padding: '8px' }}>
          <option value="#일반">#일반</option>
          <option value="#테스트">#테스트</option>
          <option value="#에러해결">#에러해결</option>
        </select>
        <button type="submit" style={{ padding: '8px 16px' }}>기록</button>
      </form>

      {/* 목록 출력 */}
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {logs.map((log) => (
          <li key={log._id} style={{
            borderBottom: '1px solid #eee',
            padding: '12px 0',
            display: 'flex', // 내용과 버튼을 가로로 배치하기 위해 추가
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div>
              <span style={{ color: '#0066cc', marginRight: '8px', fontWeight: 'bold' }}>
                {log.category}
              </span>
              <span>{log.content}</span>
              <div style={{ fontSize: '0.8rem', color: '#888', marginTop: '4px' }}>
                {new Date(log.createdAt).toLocaleString()}
              </div>
            </div>

            {/* 삭제 버튼 추가 */}
            <button
              onClick={async () => {
                const resultJson = await handleDelete(log._id)
                if (resultJson.success) {
                  fetchLogs();
                }
              }

              }
              style={{
                padding: '4px 8px',
                backgroundColor: '#ff4d4f',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              삭제
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;
