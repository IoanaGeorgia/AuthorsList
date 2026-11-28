export function getParams() {
  return new URLSearchParams(location.search);
}

export function setParams(mutator) {
  const params = new URLSearchParams(location.search);
  mutator(params);
  const qs = params.toString();
  const newUrl = `${location.pathname}${qs ? "?" + qs : ""}${location.hash}`;
  history.replaceState(null, "", newUrl);
}

export function clearModalParams() {
  setParams((p) => {
    p.delete("modal");
    p.delete("id");
    p.delete("title");
    p.delete("author");
    p.delete("pageNumber");
    p.delete("country");
    p.delete("available");
  });
}