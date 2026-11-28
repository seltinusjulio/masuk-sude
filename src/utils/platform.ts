export function isTauri(): boolean {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
}

function getFileFilter(filename: string): { name: string; extensions: string[] } {
  const lower = filename.toLowerCase();
  if (lower.endsWith('.zip')) {
    return { name: 'Arsip ZIP', extensions: ['zip'] };
  }
  if (lower.endsWith('.png')) {
    return { name: 'Gambar PNG', extensions: ['png'] };
  }
  if (lower.endsWith('.webp')) {
    return { name: 'Gambar WEBP', extensions: ['webp'] };
  }
  return { name: 'Gambar JPEG', extensions: ['jpg', 'jpeg'] };
}

/**
 * Saves a Blob cleanly on both Web (browser download) and Tauri Desktop (native Save As dialog).
 */
export async function saveBlobToDevice(
  blob: Blob,
  filename: string
): Promise<'saved' | 'cancelled'> {
  if (isTauri()) {
    const [{ save }, { writeFile }] = await Promise.all([
      import('@tauri-apps/plugin-dialog'),
      import('@tauri-apps/plugin-fs'),
    ]);

    const filePath = await save({
      defaultPath: filename,
      filters: [getFileFilter(filename)],
    });

    if (!filePath) {
      return 'cancelled';
    }

    const buffer = await blob.arrayBuffer();
    await writeFile(filePath, new Uint8Array(buffer));
    return 'saved';
  }

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return 'saved';
}
