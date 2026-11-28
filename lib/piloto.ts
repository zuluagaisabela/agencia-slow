// PILOTO SIMULADO de 2 semanas. NO son datos reales: los resultados salen de un modelo con supuestos explícitos
// (parámetros abajo) aplicados sobre la línea base real de SLOW (Meta Ads, 14 oct – 12 nov 2026).
// Generado con el script de simulación el 28-nov-2026. La auditoría y la conclusión son respuestas reales de Marta (Claude)
// sobre esos datos simulados.

export const PILOTO = {
 "dias": 14,
 "presupuesto": 366161,
 "tasaLeadABase": 10.0,
 "base": {
  "presupuesto14": 366161,
  "gasto14": 366161,
  "leadA14": 3.2,
  "costoLeadA": 53510,
  "vistasInstagramPct": 8,
  "pautaLineaQueMasVendePct": 0
 },
 "campanas": [
  {
   "id": "prescriptores",
   "nombre": "Prescriptores · Instagram",
   "nicho": "Arquitectos e interioristas",
   "canal": "Instagram (feed, reels, historias)",
   "pct": 40,
   "cpm": 12000,
   "ctr": 2.5,
   "conv": 12.0,
   "tasaLeadA": 30.0,
   "frecuencia": 1.8,
   "porque": "CPM entre el del carrusel (7.132) y el de revestimientos (17.228); CTR por debajo del carrusel (7,5 %) pero el doble del de revestimientos; menú de WhatsApp filtra compradores."
  },
  {
   "id": "empresas",
   "nombre": "Empresas con residuo · LinkedIn",
   "nicho": "Empresas con residuo textil",
   "canal": "LinkedIn + mensajes de Lina",
   "pct": 30,
   "cpm": 45000,
   "ctr": 0.9,
   "conv": 20.0,
   "tasaLeadA": 50.0,
   "frecuencia": 1.5,
   "contactoDirecto": {
    "empresas": 36,
    "respuesta": 15.0
   },
   "porque": "LinkedIn es más caro por mil, pero llega a quien decide. Se suma el primer mensaje de Lina a las 36 marcas de moda de la base, con 15 % de respuesta supuesta."
  },
  {
   "id": "retargeting",
   "nombre": "Retargeting · Instagram",
   "nicho": "Quien ya visitó la web o el perfil",
   "canal": "Instagram",
   "pct": 20,
   "cpm": 9000,
   "ctr": 3.0,
   "conv": 8.0,
   "tasaLeadA": 25.0,
   "frecuencia": 2.4,
   "porque": "Público tibio: ya conoce el material, por eso hace más clic y cuesta menos."
  },
  {
   "id": "prueba",
   "nombre": "Prueba · reel de textura",
   "nicho": "Arquitectos e interioristas",
   "canal": "Instagram reels",
   "pct": 10,
   "cpm": 7500,
   "ctr": 1.5,
   "conv": 5.0,
   "tasaLeadA": 20.0,
   "frecuencia": 1.6,
   "guardadosPct": 1.2,
   "porque": "Se pauta lo que Tomás marcó para repetir: el material de cerca (15 de 25 guardados)."
  }
 ],
 "escenarios": {
  "conservador": {
   "campanas": [
    {
     "id": "prescriptores",
     "gasto": 146464,
     "impresiones": 12205,
     "alcance": 6781,
     "clics": 183,
     "contactos": 13,
     "leadA": 4,
     "ctr": 1.5,
     "cpm": 12000,
     "costoContacto": 11266,
     "costoLeadA": 36616
    },
    {
     "id": "empresas",
     "gasto": 109848,
     "impresiones": 2441,
     "alcance": 1627,
     "clics": 13,
     "contactos": 5,
     "leadA": 2,
     "ctr": 0.53,
     "cpm": 45000,
     "costoContacto": 21970,
     "costoLeadA": 54924
    },
    {
     "id": "retargeting",
     "gasto": 73232,
     "impresiones": 8137,
     "alcance": 3390,
     "clics": 146,
     "contactos": 7,
     "leadA": 2,
     "ctr": 1.79,
     "cpm": 9000,
     "costoContacto": 10462,
     "costoLeadA": 36616
    },
    {
     "id": "prueba",
     "gasto": 36616,
     "impresiones": 4882,
     "alcance": 3051,
     "clics": 44,
     "contactos": 1,
     "leadA": 0,
     "ctr": 0.9,
     "cpm": 7500,
     "costoContacto": 36616,
     "costoLeadA": null,
     "guardados": 22
    }
   ],
   "totales": {
    "gasto": 366160,
    "impresiones": 27665,
    "clics": 386,
    "contactos": 26,
    "leadA": 8,
    "costoLeadA": 45770,
    "vistasInstagramPct": 100,
    "pautaLineaQueMasVendePct": 30,
    "empresasRespondieron": 3
   }
  },
  "esperado": {
   "campanas": [
    {
     "id": "prescriptores",
     "gasto": 146464,
     "impresiones": 12205,
     "alcance": 6781,
     "clics": 305,
     "contactos": 37,
     "leadA": 11,
     "ctr": 2.5,
     "cpm": 12000,
     "costoContacto": 3958,
     "costoLeadA": 13315
    },
    {
     "id": "empresas",
     "gasto": 109848,
     "impresiones": 2441,
     "alcance": 1627,
     "clics": 22,
     "contactos": 10,
     "leadA": 5,
     "ctr": 0.9,
     "cpm": 45000,
     "costoContacto": 10985,
     "costoLeadA": 21970
    },
    {
     "id": "retargeting",
     "gasto": 73232,
     "impresiones": 8137,
     "alcance": 3390,
     "clics": 244,
     "contactos": 20,
     "leadA": 5,
     "ctr": 3.0,
     "cpm": 9000,
     "costoContacto": 3662,
     "costoLeadA": 14646
    },
    {
     "id": "prueba",
     "gasto": 36616,
     "impresiones": 4882,
     "alcance": 3051,
     "clics": 73,
     "contactos": 4,
     "leadA": 1,
     "ctr": 1.5,
     "cpm": 7500,
     "costoContacto": 9154,
     "costoLeadA": 36616,
     "guardados": 37
    }
   ],
   "totales": {
    "gasto": 366160,
    "impresiones": 27665,
    "clics": 644,
    "contactos": 71,
    "leadA": 22,
    "costoLeadA": 16644,
    "vistasInstagramPct": 100,
    "pautaLineaQueMasVendePct": 30,
    "empresasRespondieron": 5
   }
  },
  "optimista": {
   "campanas": [
    {
     "id": "prescriptores",
     "gasto": 146464,
     "impresiones": 12205,
     "alcance": 6781,
     "clics": 397,
     "contactos": 62,
     "leadA": 19,
     "ctr": 3.25,
     "cpm": 12000,
     "costoContacto": 2362,
     "costoLeadA": 7709
    },
    {
     "id": "empresas",
     "gasto": 109848,
     "impresiones": 2441,
     "alcance": 1627,
     "clics": 29,
     "contactos": 15,
     "leadA": 8,
     "ctr": 1.19,
     "cpm": 45000,
     "costoContacto": 7323,
     "costoLeadA": 13731
    },
    {
     "id": "retargeting",
     "gasto": 73232,
     "impresiones": 8137,
     "alcance": 3390,
     "clics": 317,
     "contactos": 33,
     "leadA": 8,
     "ctr": 3.9,
     "cpm": 9000,
     "costoContacto": 2219,
     "costoLeadA": 9154
    },
    {
     "id": "prueba",
     "gasto": 36616,
     "impresiones": 4882,
     "alcance": 3051,
     "clics": 95,
     "contactos": 6,
     "leadA": 1,
     "ctr": 1.95,
     "cpm": 7500,
     "costoContacto": 6103,
     "costoLeadA": 36616,
     "guardados": 48
    }
   ],
   "totales": {
    "gasto": 366160,
    "impresiones": 27665,
    "clics": 838,
    "contactos": 116,
    "leadA": 36,
    "costoLeadA": 10171,
    "vistasInstagramPct": 100,
    "pautaLineaQueMasVendePct": 30,
    "empresasRespondieron": 7
   }
  }
 },
 "metas": {
  "leadA": 15,
  "costoLeadA": 30000,
  "vistasInstagramPct": 90,
  "empresasRespondieron": 4
 },
 "cumplimiento": {
  "leadA": 147,
  "costoLeadA": 180,
  "vistasInstagramPct": 111,
  "empresasRespondieron": 125
 },
 "mejoraCostoLeadAPct": 69
} as const;

export const MARTA_PILOTO = {
 "veredicto": "Lista para pagar",
 "puntaje": 80,
 "llegaAlNicho": "Sí",
 "resumen": "La configuración apunta a arquitectos e interioristas en Instagram del Valle de Aburrá y no repite el error de octubre–noviembre: no hay feed de Facebook, la edad excluye a mayores de 55 y hay exclusiones de donación. Se puede pagar si antes se asegura la medición de Lead A y se confirma que SLOW puede entregar muestras, porque los resultados son simulados y no prueban cuántos contactos son compradores.",
 "hallazgos": [
  {
   "tema": "Objetivo",
   "estado": "Bien",
   "explicacion": "Clientes potenciales es el objetivo correcto. Según la guía de WhatsApp Business (fuente oficial de Meta), optimizar para clientes potenciales costó 24 % menos por cliente que optimizar para conversaciones."
  },
  {
   "tema": "Ubicaciones",
   "estado": "Bien",
   "explicacion": "Solo usa feed, reels e historias de Instagram. Corrige el 92 % en feed de Facebook de la captura 'Pauta 2.1'."
  },
  {
   "tema": "Público y edad",
   "estado": "Bien",
   "explicacion": "El rango de 25 a 54 años saca al grupo de 55 o más, que fue el 23 % del público en octubre–noviembre. Ese rango es un supuesto porque no hay datos de edad de compradores reales."
  },
  {
   "tema": "Intereses y exclusiones",
   "estado": "Bien",
   "explicacion": "Usa 2 filtros (Arquitectura y Diseño de interiores), dentro del máximo de 2 o 3 que recomienda la guía de LinkedIn. También excluye donación de ropa y ropa de segunda mano. El interés 'Arquitectura' también atrae estudiantes y curiosos."
  },
  {
   "tema": "Ubicación geográfica",
   "estado": "Bien",
   "explicacion": "Según la base de ventas, Medellín, Bello y Envigado suman el 85,5 % (61,8 + 19,7 + 4). Itagüí y Sabaneta no aparecen en ventas, pero son del área metropolitana. Bogotá (7,3 %) queda para una prueba posterior."
  },
  {
   "tema": "Destino y medición",
   "estado": "Revisar",
   "explicacion": "WhatsApp con menú separa proyecto y residuos. Pero un destino WhatsApp no lleva UTM (etiqueta en el enlace que dice de qué anuncio viene el clic), y sin etiquetas no se sabe cuántos contactos son Lead A."
  },
  {
   "tema": "Pieza y texto",
   "estado": "Revisar",
   "explicacion": "El texto engancha por el acabado y usa datos de la web (11 referencias, desde COP 155.000/m²), sin cifras de impacto. La pieza visual no se ve en la captura. 'Pide tu muestra' promete algo que no está en el contexto."
  },
  {
   "tema": "Presupuesto",
   "estado": "Bien",
   "explicacion": "COP 10.462 diarios × 14 días = COP 146.468. Es menos de la mitad de lo que se gastó en WhatsApp revestimientos (COP 363.867) y alcanza para un piloto."
  },
  {
   "tema": "Resultados",
   "estado": "Bien",
   "explicacion": "Son resultados SIMULADOS. Costo por resultado: COP 3.958 frente a 5.351, es decir (5.351 − 3.958) ÷ 5.351 = 26 % menos. CTR (porcentaje de quienes ven el anuncio y hacen clic): 2,5 % frente a 1,19 %. CPM (costo por mil impresiones): COP 12.000 frente a 17.228, es decir (17.228 − 12.000) ÷ 17.228 = 30 % menos. Frecuencia: 1,8 frente a 2,04. Van por buen camino, pero no muestran calidad de contacto."
  }
 ],
 "conclusion": "## Conclusión del piloto (simulación, no son datos reales)\n\n**1. En la simulación, la solución sí favorecería a SLOW:** incluso el escenario conservador (8 clientes a COP 45.770) cuesta menos por cliente que la línea base de COP 53.510, una baja de 14,5 % ((53.510 − 45.770) ÷ 53.510); el escenario esperado bajaría el costo 68,9 % ((53.510 − 16.644) ÷ 53.510).\n\n**2. Lo más probable es quedar entre el conservador y el esperado**, porque en solo 14 días Meta todavía está aprendiendo a quién mostrar los anuncios y las metas de 15 clientes y COP 30.000 exigen superar el punto medio.\n\n**3. El tramo de LinkedIn es el más incierto:** el 30 % equivale a COP 109.848 (366.161 × 0,30), y la referencia es de USD 60–90 por cliente potencial en Latinoamérica (ZenABM, orientativo, no es dato de Colombia), así que las 5 empresas con residuo pueden ser optimistas para ese monto.\n\n**4. En la prueba real hay que vigilar tres cosas:**\n   - **Cuántos chats son compradores reales:** la línea base usa el *supuesto* de 1 de cada 10, así que hay que medirlo con las etiquetas Lead A, Lead B y Remodelación de WhatsApp.\n   - **Que las vistas lleguen de verdad a Instagram:** la meta es al menos 90 %, frente al 8 % de hoy, según el desglose del anuncio \"Pauta 2.1\".\n   - **Que cada anuncio lleve su UTM:** es la etiqueta en el enlace que permite saber de qué anuncio vino cada visita a la web.\n\n**5. Recomendación:** hacer el piloto real con esta misma distribución y definir de antemano un punto de corte. Si al día 7 el costo por cliente con proyecto supera COP 45.770, se mueve presupuesto de LinkedIn a retargeting en Instagram (volver a mostrar anuncios a quienes ya visitaron la web o el perfil).",
 "fecha": "28-nov-2026"
} as const;

// Auditoría real de la campaña de oct–nov (la del 46 %), para comparar.
export const MARTA_REAL = { veredicto: "No pagar así", puntaje: 25 } as const;
