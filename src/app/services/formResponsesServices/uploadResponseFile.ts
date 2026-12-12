export async function uploadResponseFile(
  url: string,
  file: Blob,
  contentType: string,
) {
  const response = await fetch(url, {
    method: "PUT",
    headers: { "Content-Type": contentType },
    body: file,
  });

  if (!response.ok) {
    throw new Error(`O upload do arquivo falhou (HTTP ${response.status}).`);
  }
}
