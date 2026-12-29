"use client";

import { useEffect } from "react";

// A barra de rolagem da página pertence ao <html>, então a cor da raça
// precisa estar nele enquanto a ficha estiver aberta.
// `abaNome`: na aba da raça, o fundo da página inteira ganha o tom da raça e o nome da
// aba aparece gigante e esmaecido ao fundo (regras em globals.css, `html[data-aba-raca]`).
export default function AcentoDaPagina({ t, p, abaNome = null }) {
  useEffect(() => {
    const el = document.documentElement;
    el.dataset.acento = "";
    el.style.setProperty("--ac-t", t);
    el.style.setProperty("--ac-p", p);
    if (abaNome) {
      el.dataset.abaRaca = "";
      // O fundo base da aba é quente (sangue); o Caçador usa um preto frio.
      if (abaNome === "A Marca") el.style.setProperty("--fundo-aba", "#0a0b0c");
      // Humano: a cor de papel dele é quase preta, então o brilho usa o tom de osso.
      if (abaNome === "Habilidades") {
        el.style.setProperty("--fundo-aba", "#11100e");
        el.style.setProperty("--brilho-aba", `color-mix(in srgb, ${t} 17%, transparent)`);
      }
      el.style.setProperty("--aba-nome", JSON.stringify(abaNome));
    }
    return () => {
      delete el.dataset.acento;
      delete el.dataset.abaRaca;
      el.style.removeProperty("--aba-nome");
      el.style.removeProperty("--fundo-aba");
      el.style.removeProperty("--brilho-aba");
      el.style.removeProperty("--ac-t");
      el.style.removeProperty("--ac-p");
    };
  }, [t, p, abaNome]);

  return null;
}