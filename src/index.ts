import express from 'express';
import type { Request, Response } from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

// .env 파일의 환경변수를 불러옴
dotenv.config();

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// 1. MongoDB 연결
mongoose
	.connect(process.env.MONGO_URI as string)
	.then(() => console.log('✅ MongoDB 연결 성공! 🚀'))
	.catch((err) => console.error('❌ MongoDB 연결 실패:', err));

// 2. Mongoose 스키마 및 모델 정의 (DB 테이블 구조)
const workLogSchema = new mongoose.Schema({
	content: { type: String, required: true },
	category: { type: String, default: '#일반' },
	createdAt: { type: Date, default: Date.now },
});

const WorkLog = mongoose.model('WorkLog', workLogSchema);

// 3. GET API: 모든 업무 기록 불러오기 (DB에서 조회)
app.get('/logs', async (req: Request, res: Response) => {
	try {
		const logs = await WorkLog.find().sort({ createdAt: -1 }); // 최신순 정렬
		res.json({ success: true, data: logs });
	} catch (error) {
		res.status(500).json({ success: false, message: '서버 에러 발생' });
	}
});

// 4. POST API: 새로운 업무 기록 추가하기 (DB에 저장)
app.post('/logs', async (req: Request, res: Response) => {
	const { content, category } = req.body;

	if (!content) {
		return res
			.status(400)
			.json({ success: false, message: '내용(content)은 필수입니다.' });
	}

	try {
		const newLog = new WorkLog({ content, category });
		await newLog.save(); // 실제 데이터베이스에 저장!

		res.status(201).json({
			success: true,
			message: '성공적으로 기록되었습니다.',
			data: newLog,
		});
	} catch (error) {
		res
			.status(500)
			.json({ success: false, message: '데이터 저장 중 에러 발생' });
	}
});

// 5. DELETE API: 특정 업무 기록 삭제하기
app.delete('/logs/:id', async (req: Request, res: Response) => {
	try {
		const { id } = req.params;

		// DB에서 해당 ID를 가진 데이터를 찾아서 삭제
		const deletedLog = await WorkLog.findByIdAndDelete(id);

		if (!deletedLog) {
			return res
				.status(404)
				.json({ success: false, message: '해당 기록을 찾을 수 없습니다.' });
		}

		res.json({ success: true, message: '성공적으로 삭제되었습니다.' });
	} catch (error) {
		res.status(500).json({ success: false, message: '삭제 중 서버 에러 발생' });
	}
});

app.listen(PORT, () => {
	console.log(`서버가 http://localhost:${PORT} 에서 실행 중이야!`);
});
