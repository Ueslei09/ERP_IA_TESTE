<script setup>
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  BarElement,
  ArcElement,
  CategoryScale,
  LinearScale,
} from "chart.js";
import { Bar, Doughnut } from "vue-chartjs";

ChartJS.register(
  Title,
  Tooltip,
  Legend,
  BarElement,
  ArcElement,
  CategoryScale,
  LinearScale
);

defineProps({
  dadosCompetencia: { type: Object, required: true },
  dadosSituacao: { type: Object, required: true },
});

const opcoesBarra = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { position: "bottom" },
  },
  scales: {
    y: { beginAtZero: true },
  },
};

const opcoesRosca = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { position: "bottom" },
  },
};
</script>

<template>
  <div class="row g-3 mb-4">
    <div class="col-12 col-lg-8">
      <div class="card border-0 shadow-sm h-100">
        <div class="card-header bg-white fw-semibold">
          <i class="bi bi-bar-chart-fill me-2 text-primary"></i>
          Recebíveis por Competência (Mês/Ano)
        </div>
        <div class="card-body" style="height: 290px;">
          <Bar :data="dadosCompetencia" :options="opcoesBarra" />
        </div>
      </div>
    </div>

    <div class="col-12 col-lg-4">
      <div class="card border-0 shadow-sm h-100">
        <div class="card-header bg-white fw-semibold">
          <i class="bi bi-pie-chart-fill me-2 text-success"></i>
          Composição por Situação
        </div>
        <div class="card-body" style="height: 290px;">
          <Doughnut :data="dadosSituacao" :options="opcoesRosca" />
        </div>
      </div>
    </div>
  </div>
</template>