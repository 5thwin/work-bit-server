// 3. 데이터 삭제하기 (DELETE API)
export const handleDelete = async (id: string) => {
	if (!window.confirm('정말 삭제하시겠습니까?')) return;

	try {
		const res = await fetch(`http://localhost:3000/logs/${id}`, {
			method: 'DELETE',
		});

		const json = await res.json();
		return json;
	} catch (error) {
		console.error('데이터 삭제 실패:', error);
	}
};
