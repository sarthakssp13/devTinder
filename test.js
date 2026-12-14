async function main() {
  try {
    const results = await Promise.all([
      Promise.resolve("a"),
      "b",
      new Promise((r) => setTimeout(() => r("c"), 100)),
      Promise.reject(new Error("x")),
    ]);
    console.log(results);
  } catch (e) {
    console.log("caught:", e.message);
  }
}

main();