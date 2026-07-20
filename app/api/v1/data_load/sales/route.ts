import { put } from '@vercel/blob';
import { NextResponse } from 'next/server';
import Papa from 'papaparse';
import { db } from '@/lib/db';
import { salesRecords } from '@/lib/db/schema';

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: '파일이 없습니다.' }, { status: 400 });
    }

    // 1. Vercel Blob에 원본 CSV 백업
    const blob = await put(`sales/${Date.now()}-${file.name}`, file, { access: 'private' });

    // 2. CSV 파싱
    const text = await file.text();
    const parsed = Papa.parse(text, { header: true, skipEmptyLines: true });
    const records = parsed.data as any[];

    // 3. Drizzle을 사용한 Bulk Insert
    // 파싱된 데이터를 Drizzle 스키마 타입에 맞게 변환
    const valuesToInsert = records.map(row => ({
      orderId: row.order_id,
      orderDate: row.order_date,
      customerName: row.customer_name,
      productName: row.product_name,
      category: row.category,
      quantity: parseInt(row.quantity),
      unitPrice: row.unit_price, // Drizzle numeric/decimal 타입에 맞게 처리
      totalAmount: row.total_amount,
    }));

    // Drizzle의 insert().values()를 사용하여 한 번에 꽂아 넣음 (가장 효율적)
    await db.insert(salesRecords).values(valuesToInsert).onConflictDoNothing();

    return NextResponse.json({ 
      success: true, 
      message: `${records.length}건의 데이터가 저장되었습니다.`,
      blobUrl: blob.url 
    });

  } catch (error) {
    console.error('Upload Error:', error);
    return NextResponse.json({ error: '서버 처리 중 오류가 발생했습니다.' }, { status: 500 });
  }
}