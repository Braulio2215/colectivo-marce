import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "https://qouyjwgctcyvpakyfgnf.supabase.co";
const SUPABASE_KEY = "sb_publishable_FNrcFzIK4sqLBZlfuuEemw_nLt8-X8V";
const db = createClient(SUPABASE_URL, SUPABASE_KEY);

const telefono = "5216871479885";
const contenedor = document.getElementById("lista-productos");
const buscador = document.getElementById("buscador");
const botonesCat = document.querySelectorAll(".btn-cat[data-categoria]");

let productos = [];

async function iniciarTienda() {
    contenedor.innerHTML = "<p>Cargando catálogo...</p>";

    const { data, error } = await db
        .from("productos")
        .select("*")
        .order("id", { ascending: false });

    if (error) {
        contenedor.innerHTML = "<p>Error al cargar los productos.</p>";
        return;
    }

    productos = data;
    dibujarLista(productos);
}

function dibujarLista(lista) {
    contenedor.innerHTML = "";
    lista.forEach((prod) => {
        const tarjeta = document.createElement("div");
        tarjeta.classList.add("tarjeta");
        tarjeta.innerHTML = `
            <img src="${prod.imagen}" alt="${prod.nombre}">
            <small>${prod.categoria}</small>
            <h3>${prod.nombre}</h3>
            <p>${prod.descripcion}</p>
            <span>${prod.precio}</span>
            <button class="btn-whatsapp">Pedir por WhatsApp</button>
        `;
        tarjeta.querySelector(".btn-whatsapp").addEventListener("click", () => {
            const mensaje = `¡Hola! Me interesa pedir: ${prod.nombre} (${prod.precio}) que vi en Colectivo Marce.`;
           const url = "https://wa.me" + "/" + telefono + "?text=" + encodeURIComponent(mensaje);
            window.open(url, "_blank");
        });
        contenedor.appendChild(tarjeta);
    });
}

buscador.addEventListener("input", () => {
    const texto = buscador.value.toLowerCase();
    const filtrados = productos.filter(prod => 
        prod.nombre.toLowerCase().includes(texto) || 
        prod.descripcion.toLowerCase().includes(texto)
    );
    dibujarLista(filtrados);
});

botonesCat.forEach(boton => {
    boton.addEventListener("click", () => {
        botonesCat.forEach(b => b.classList.remove("activo"));
        boton.classList.add("activo");

        const cat = boton.getAttribute("data-categoria");
        if (cat === "Todas") {
            dibujarLista(productos);
        } else {
            const filtrados = productos.filter(prod => prod.categoria === cat);
            dibujarLista(filtrados);
        }
    });
});

iniciarTienda();