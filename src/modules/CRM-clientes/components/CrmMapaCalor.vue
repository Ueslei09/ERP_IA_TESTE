<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const props = defineProps({
  regioes: { type: Array, default: () => [] },
  formatarMoeda: { type: Function, required: true },
});

const metrica = ref("faturamento"); // "faturamento" | "frequencia"
const mapContainer = ref(null);
let mapInstance = null;
let layerGroup = null;

function renderizarCamadas() {
  if (!mapInstance || !layerGroup) return;
  layerGroup.clearLayers();

  const lista = props.regioes || [];
  if (!lista.length) return;

  const valores = lista.map((r) =>
    metrica.value === "faturamento"
      ? Number(r.faturamento || 0)
      : Number(r.qtd_compras || 0)
  );
  const maxValor = Math.max(...valores, 1);

  const bounds = [];

  for (const reg of lista) {
    const val =
      metrica.value === "faturamento"
        ? Number(reg.faturamento || 0)
        : Number(reg.qtd_compras || 0);
    const ratio = Math.max(0.18, val / maxValor);
    const radius = 14000 + ratio * 65000;

    const circle = L.circle([reg.lat, reg.lng], {
      radius,
      color: metrica.value === "faturamento" ? "#dc2626" : "#2563eb",
      fillColor: metrica.value === "faturamento" ? "#ef4444" : "#3b82f6",
      fillOpacity: 0.35 + ratio * 0.35,
      weight: 2,
    });

    circle.bindPopup(`
      <div style="min-width:170px">
        <strong>${reg.label}</strong><br/>
        Faturamento: <b>${props.formatarMoeda(reg.faturamento)}</b><br/>
        Compras/NF-e: <b>${reg.qtd_compras}</b><br/>
        Clientes: <b>${reg.clientes}</b>
      </div>
    `);

    circle.addTo(layerGroup);
    bounds.push([reg.lat, reg.lng]);
  }

  if (bounds.length === 1) {
    mapInstance.setView(bounds[0], 7);
  } else if (bounds.length > 1) {
    mapInstance.fitBounds(bounds, { padding: [30, 30], maxZoom: 8 });
  }
}

onMounted(() => {
  mapInstance = L.map(mapContainer.value).setView([-16.6869, -49.2648], 5);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "© OpenStreetMap",
    maxZoom: 18,
  }).addTo(mapInstance);

  layerGroup = L.layerGroup().addTo(mapInstance);
  renderizarCamadas();
});

watch(
  () => [props.regioes, metrica.value],
  () => renderizarCamadas(),
  { deep: true }
);

onBeforeUnmount(() => {
  if (mapInstance) {
    mapInstance.remove();
    mapInstance = null;
  }
});
</script>

<template>
  <div class="card border-0 shadow-sm">
    <div class="card-header bg-white py-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
      <h6 class="mb-0 fw-semibold">
        <i class="bi bi-geo-alt-fill me-2 text-danger"></i>
        Mapa de Calor de Compras
      </h6>

      <div class="btn-group btn-group-sm" role="group">
        <button
          type="button"
          class="btn"
          :class="metrica === 'faturamento' ? 'btn-danger' : 'btn-outline-danger'"
          @click="metrica = 'faturamento'"
        >
          Faturamento (R$)
        </button>
        <button
          type="button"
          class="btn"
          :class="metrica === 'frequencia' ? 'btn-primary' : 'btn-outline-primary'"
          @click="metrica = 'frequencia'"
        >
          Frequência
        </button>
      </div>
    </div>

    <div class="card-body p-0">
      <div ref="mapContainer" style="height: 360px; width: 100%;"></div>
    </div>
  </div>
</template>