const url = "https://lqngobbihtwhspcbahvi.supabase.co/rest/v1/products";
const apikey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxxbmdvYmJpaHR3aHNwY2JhaHZpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg5MjY1MTgsImV4cCI6MjA5NDUwMjUxOH0.poZZaOaFIwxheSG9KZOxici7XovGtL1TSVUw6TGiiSQ";

fetch(url, {
  method: "POST",
  headers: {
    "apikey": apikey,
    "Authorization": `Bearer ${apikey}`,
    "Content-Type": "application/json",
    "Prefer": "return=representation"
  },
  body: JSON.stringify({
    slug: "test-product-rls-check",
    name: "Test RLS Product",
    price: 99.99,
    category_id: "6e38468c-fda2-4450-a323-6a4808c887d0" // Tops
  })
})
.then(res => res.json().then(data => ({ status: res.status, data })))
.then(res => {
  console.log("INSERTION RESULT:");
  console.log(JSON.stringify(res, null, 2));
})
.catch(err => {
  console.error("Error testing insertion:", err);
});
