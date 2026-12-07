// Sube y valida una foto para la galería de Proyectos Reales (devuelve Data URL optimizado para guardar en landing_config).
// Solo con sesión activa del editor /admin.

import { NextRequest, NextResponse } from 'next/server';
import { hasEditorSession } from '@/lib/session';

const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
const MAX_BYTES = 1.5 * 1024 * 1024; // 1.5 MB máx tras compresión en cliente

export async function POST(request: NextRequest) {
  if (!(await hasEditorSession())) {
    return NextResponse.json({ error: 'Tu sesión del editor expiró. Vuelve a entrar con la clave.' }, { status: 401 });
  }
  try {
    const formData = await request.formData();
    const file = formData.get('image');
    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'No se recibió ninguna imagen.' }, { status: 400 });
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json({ error: 'Formato no permitido. Usa JPG, PNG o WEBP.' }, { status: 400 });
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: 'La imagen es muy pesada. Máximo 1.5 MB.' }, { status: 400 });
    }

    const dataUrl = `data:${file.type};base64,${Buffer.from(await file.arrayBuffer()).toString('base64')}`;
    return NextResponse.json({ success: true, dataUrl });
  } catch (error) {
    console.error('[upload-project-image] Error:', error);
    return NextResponse.json({ error: 'Error interno al procesar la imagen.' }, { status: 500 });
  }
}

