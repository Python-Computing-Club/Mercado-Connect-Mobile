// src/services/firestore/categorias.js
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase";

const categoriasRef = collection(db, "categorias");

/**
 * Lista todas as categorias globais sem repetir nomes.
 * Cada documento possui pelo menos o atributo: { nome: "Bebidas" }
 */
export const listarCategoriasGlobais = async () => {
  try {
    const snapshot = await getDocs(categoriasRef);

    const categorias = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    // Remover duplicadas
    const unicas = [];
    const nomesVistos = new Set();

    for (const cat of categorias) {
      if (!nomesVistos.has(cat.nome)) {
        nomesVistos.add(cat.nome);
        unicas.push(cat);
      }
    }

    return unicas; // [{ id, nome }]
  } catch (error) {
    console.error("Erro ao listar categorias globais", error);
    return [];
  }
};
