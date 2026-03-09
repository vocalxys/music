import { NextResponse } from 'next/server';
import { db } from '@/firebase';
import { collection, getDocs, deleteDoc, doc, setDoc } from 'firebase/firestore';

export async function GET() {
  try {
    const licensesRef = collection(db, 'licenses');
    const snapshot = await getDocs(licensesRef);
    
    // Delete all existing licenses
    const deletePromises = snapshot.docs.map(document => deleteDoc(document.ref));
    await Promise.all(deletePromises);
    
    // Create the admin license
    const adminLicenseId = 'Mk2010047xys!!!!';
    await setDoc(doc(db, 'licenses', adminLicenseId), {
      key: adminLicenseId,
      duration: '무제한',
      maxUses: 9999,
      currentUses: 0,
      type: '관리자',
      status: '활성',
      createdAt: new Date().toISOString().split('T')[0]
    });
    
    return NextResponse.json({ success: true, message: 'Licenses reset successfully' });
  } catch (error) {
    console.error('Error resetting licenses:', error);
    return NextResponse.json({ success: false, error: 'Failed to reset licenses' }, { status: 500 });
  }
}
