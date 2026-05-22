const url = "https://lqngobbihtwhspcbahvi.supabase.co/rest/v1/products?select=id,slug,name,tags,category_id,colors,sizes,price,images&limit=5";
const apikey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxxbmdvYmJpaHR3aHNwY2JhaHZpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg5MjY1MTgsImV4cCI6MjA5NDUwMjUxOH0.poZZaOaFIwxheSG9KZOxici7XovGtL1TSVUw6TGiiSQ";

fetch(url, {
  headers: {
    "apikey": apikey,
    "Authorization": `Bearer ${apikey}`
  }
})
.then(res => res.json())
.then(data => {
  console.log("PRODUCTS SAMPLE:");
  console.log(JSON.stringify(data, null, 2));
})
.catch(err => {
  console.error("Error fetching products:", err);
});
