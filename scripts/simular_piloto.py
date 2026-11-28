# Piloto SIMULADO de 2 semanas para la Agencia SLOW.
# Parte de la línea base real (Meta Ads 14 oct – 12 nov 2026) y aplica supuestos explícitos.
import json, math

DIAS_BASE = 30
DIAS_PILOTO = 14
GASTO_MES = 784631
PRESUPUESTO = round(GASTO_MES / DIAS_BASE * DIAS_PILOTO)  # misma inversión diaria

# Línea base real escalada a 14 días (campaña WhatsApp revestimientos, la del 46 %)
base_gasto_rev = 363867
base_conv = 68
TASA_LEAD_A_BASE = 0.10  # SUPUESTO: 1 de cada 10 chats era un comprador con proyecto (hoy no se mide)
base = {
    "presupuesto14": PRESUPUESTO,
    "gasto14": round(GASTO_MES / DIAS_BASE * DIAS_PILOTO),
    "leadA14": round(base_conv / DIAS_BASE * DIAS_PILOTO * TASA_LEAD_A_BASE, 1),
    "costoLeadA": round(base_gasto_rev / (base_conv * TASA_LEAD_A_BASE)),
    "vistasInstagramPct": 8,
    "pautaLineaQueMasVendePct": 0,
}

# Campañas del piloto: reparto 40/30/20/10 y parámetros SUPUESTOS (rangos dentro de lo que ya pagó SLOW)
CAMPANAS = [
    {"id": "prescriptores", "nombre": "Prescriptores · Instagram", "nicho": "Arquitectos e interioristas", "canal": "Instagram (feed, reels, historias)", "pct": 40,
     "cpm": 12000, "ctr": 2.5, "conv": 12.0, "tasaLeadA": 30.0, "frecuencia": 1.8,
     "porque": "CPM entre el del carrusel (7.132) y el de revestimientos (17.228); CTR por debajo del carrusel (7,5 %) pero el doble del de revestimientos; menú de WhatsApp filtra compradores."},
    {"id": "empresas", "nombre": "Empresas con residuo · LinkedIn", "nicho": "Empresas con residuo textil", "canal": "LinkedIn + mensajes de Lina", "pct": 30,
     "cpm": 45000, "ctr": 0.9, "conv": 20.0, "tasaLeadA": 50.0, "frecuencia": 1.5, "contactoDirecto": {"empresas": 36, "respuesta": 15.0},
     "porque": "LinkedIn es más caro por mil, pero llega a quien decide. Se suma el primer mensaje de Lina a las 36 marcas de moda de la base, con 15 % de respuesta supuesta."},
    {"id": "retargeting", "nombre": "Retargeting · Instagram", "nicho": "Quien ya visitó la web o el perfil", "canal": "Instagram", "pct": 20,
     "cpm": 9000, "ctr": 3.0, "conv": 8.0, "tasaLeadA": 25.0, "frecuencia": 2.4,
     "porque": "Público tibio: ya conoce el material, por eso hace más clic y cuesta menos."},
    {"id": "prueba", "nombre": "Prueba · reel de textura", "nicho": "Arquitectos e interioristas", "canal": "Instagram reels", "pct": 10,
     "cpm": 7500, "ctr": 1.5, "conv": 5.0, "tasaLeadA": 20.0, "frecuencia": 1.6, "guardadosPct": 1.2,
     "porque": "Se pauta lo que Tomás marcó para repetir: el material de cerca (15 de 25 guardados)."},
]

ESCENARIOS = {"conservador": 0.6, "esperado": 1.0, "optimista": 1.3}

def correr(m):
    filas = []
    for c in CAMPANAS:
        gasto = round(PRESUPUESTO * c["pct"] / 100)
        impr = round(gasto / c["cpm"] * 1000)
        alcance = round(impr / c["frecuencia"])
        clics = round(impr * c["ctr"] * m / 100)
        contactos = clics * c["conv"] * m / 100
        if "contactoDirecto" in c:
            contactos += c["contactoDirecto"]["empresas"] * c["contactoDirecto"]["respuesta"] * m / 100
        contactos = round(contactos)
        lead_a = round(contactos * c["tasaLeadA"] / 100)
        fila = {"id": c["id"], "gasto": gasto, "impresiones": impr, "alcance": alcance, "clics": clics, "contactos": contactos, "leadA": lead_a,
                "ctr": round(clics / impr * 100, 2) if impr else 0, "cpm": c["cpm"], "costoContacto": round(gasto / contactos) if contactos else None,
                "costoLeadA": round(gasto / lead_a) if lead_a else None}
        if "guardadosPct" in c:
            fila["guardados"] = round(alcance * c["guardadosPct"] * m / 100)
        filas.append(fila)
    t = {k: sum(f[k] for f in filas) for k in ["gasto", "impresiones", "clics", "contactos", "leadA"]}
    t["costoLeadA"] = round(t["gasto"] / t["leadA"]) if t["leadA"] else None
    meta_impr = sum(f["impresiones"] for f in filas if f["id"] != "empresas")
    t["vistasInstagramPct"] = 100 if meta_impr else 0
    t["pautaLineaQueMasVendePct"] = 30
    t["empresasRespondieron"] = round(36 * 0.15 * m)
    return filas, t

res = {k: dict(zip(["campanas", "totales"], correr(m))) for k, m in ESCENARIOS.items()}

METAS = {"leadA": 15, "costoLeadA": 30000, "vistasInstagramPct": 90, "empresasRespondieron": 4}

e = res["esperado"]["totales"]
cumplimiento = {
    "leadA": round(e["leadA"] / METAS["leadA"] * 100),
    "costoLeadA": round(METAS["costoLeadA"] / e["costoLeadA"] * 100),
    "vistasInstagramPct": round(e["vistasInstagramPct"] / METAS["vistasInstagramPct"] * 100),
    "empresasRespondieron": round(e["empresasRespondieron"] / METAS["empresasRespondieron"] * 100),
}
mejora_costo = round((1 - e["costoLeadA"] / base["costoLeadA"]) * 100)

salida = {"dias": DIAS_PILOTO, "presupuesto": PRESUPUESTO, "tasaLeadABase": TASA_LEAD_A_BASE * 100, "base": base, "campanas": CAMPANAS,
          "escenarios": res, "metas": METAS, "cumplimiento": cumplimiento, "mejoraCostoLeadAPct": mejora_costo}
print(json.dumps({"presupuesto": PRESUPUESTO, "base": base, "esperado": e, "conservador": res["conservador"]["totales"], "optimista": res["optimista"]["totales"],
                  "cumplimiento": cumplimiento, "mejora": mejora_costo, "campanas": res["esperado"]["campanas"]}, ensure_ascii=False, indent=1))
open("piloto.json", "w", encoding="utf-8").write(json.dumps(salida, ensure_ascii=False, indent=1))
