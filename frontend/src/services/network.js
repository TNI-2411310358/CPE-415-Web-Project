export async function networkRequest(path, options = {}) {
  const token = sessionStorage.getItem("nimsSessionToken");
  const response = await fetch(`/api/network/${path}`, {
    ...options,
    headers: { ...options.headers, Authorization: `Bearer ${token ?? ""}` },
  });

  if (response.status === 401) throw new Error("signIn", { cause: 401 });
  if (response.status === 403) throw new Error("adminRequired", { cause: 403 });

  const data = await response.json();
  if (!response.ok) throw new Error(data.code ?? "requestFailed");
  return data;
}
