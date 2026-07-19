// URL API Backend Node.js (Sesuaikan port/domain dengan backend kamu)
const API_URL = "https://repository-name-smart-garden-dashboard-production.up.railway.app/api/data"; 

// Inisialisasi Chart.js
const ctx = document.getElementById('iotChart').getContext('2d');
const maxDataPoints = 10; // Jumlah baris data yang tampil di grafik

const iotChart = new Chart(ctx, {
    type: 'line',
    data: {
        labels: [], // Tempat menampung waktu/jam
        datasets: [
            {
                label: 'Soil Moisture',
                data: [],
                borderColor: '#f59e0b', // Warna Amber bawaan sensor Soil
                backgroundColor: 'rgba(245, 158, 11, 0.05)', // Efek transparansi di bawah garis
                borderWidth: 3,
                tension: 0.4, // Membuat lekukan grafik lebih halus & estetik
                pointRadius: 2
            },
            {
                label: 'LDR (Cahaya)',
                data: [],
                borderColor: '#eab308', // Warna Kuning bawaan sensor LDR
                backgroundColor: 'rgba(234, 179, 8, 0.05)',
                borderWidth: 3,
                tension: 0.4,
                pointRadius: 2
            },
            {
                label: 'Water Level',
                data: [],
                borderColor: '#22c55e', // Diubah ke Hijau Neon agar senada dengan tema dasbor
                backgroundColor: 'rgba(34, 197, 94, 0.05)',
                borderWidth: 3,
                tension: 0.4,
                pointRadius: 2
            }
        ]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
            x: {
                grid: { color: 'rgba(4, 120, 87, 0.1)' }, // Grid hijau super samar
                ticks: { color: '#64748b' }
            },
            y: {
                grid: { color: 'rgba(4, 120, 87, 0.1)' },
                ticks: { color: '#64748b' }
            }
        },
        plugins: {
            legend: {
                labels: { color: '#f1f5f9' }
            }
        }
    }
});

// Fungsi untuk memperbarui Grafik Realtime
function updateChart(time, soil, ldr, water) {
    if (iotChart.data.labels.length >= maxDataPoints) {
        iotChart.data.labels.shift();
        iotChart.data.datasets[0].data.shift();
        iotChart.data.datasets[1].data.shift();
        iotChart.data.datasets[2].data.shift();
    }

    iotChart.data.labels.push(time);
    iotChart.data.datasets[0].data.push(soil);
    iotChart.data.datasets[1].data.push(ldr);
    iotChart.data.datasets[2].data.push(water);
    iotChart.update();
}

// Fungsi Utama: Mengambil data dari Node.js API
async function getSensorData() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error("Koneksi gagal");

        const data = await response.json();

        // 1. Update Teks Angka Sensor
        document.getElementById('soil-value').innerText = data.soil;
        document.getElementById('ldr-value').innerText = data.ldr;
        document.getElementById('water-value').innerText = data.water;
        
        const waktuLokal = new Date(data.created_at).toLocaleTimeString('id-ID');
        document.getElementById('server-time').innerText = waktuLokal;

        // --- TAMBAHKAN KODE BARU INI UNTUK UPDATE TANGGAL OTOMATIS ---
        const opsiTanggal = { year: 'numeric', month: 'long', day: 'numeric' };
        const tanggalHariIni = new Date().toLocaleDateString('id-ID', opsiTanggal);
        
        // Cari elemen dengan teks kalender, lalu update
        const dateElement = document.querySelector('header span.text-emerald-400');
        if (dateElement) {
            dateElement.innerText = tanggalHariIni;
        }
        // -------------------------------------------------------------

        // 2. Logika Status Text Sensor (Kering/Basah, Gelap/Terang)
        document.getElementById('soil-status').innerText = data.soil > 3000 ? "Kering" : "Lembab";
        document.getElementById('ldr-status').innerText = data.ldr > 2500 ? "Gelap" : "Terang";
        document.getElementById('water-status').innerText = data.water > 1000 ? "Cukup" : "Habis";

        // 3. Update Status Saklar Pompa
        const pump = document.getElementById('pump-status');
        const pumpToggle = document.getElementById('pump-toggle'); // Ambil elemen toggle pompa

        if (data.pump_status === "ON" || data.pump_status === 1) {
            pump.innerText = "ON";
            pump.className = "text-[10px] text-emerald-400 font-bold";
            // Desain Toggle saat ON (Geser ke Kanan / justify-end)
            pumpToggle.className = "w-8 h-4 bg-emerald-500 rounded-full p-0.5 cursor-pointer flex justify-end";
            pumpToggle.innerHTML = '<div class="bg-white w-3 h-3 rounded-full"></div>';
        } else {
            pump.innerText = "OFF";
            pump.className = "text-[10px] text-slate-600 font-bold";
            // Desain Toggle saat OFF (Geser ke Kiri / justify-start)
            pumpToggle.className = "w-8 h-4 bg-emerald-950 border border-emerald-900 rounded-full p-0.5 cursor-pointer flex justify-start";
            pumpToggle.innerHTML = '<div class="bg-emerald-800 w-3 h-3 rounded-full"></div>';
        }

        // 4. Update Status Saklar Lampu
        const lamp = document.getElementById('lamp-status');
        const lampToggle = document.getElementById('lamp-toggle'); // Ambil elemen toggle lampu

        if (data.lamp_status === "ON" || data.lamp_status === 1) {
            lamp.innerText = "ON";
            lamp.className = "text-[10px] text-emerald-400 font-bold";
            // Desain Toggle saat ON (Geser ke Kanan / justify-end)
            lampToggle.className = "w-8 h-4 bg-emerald-500 rounded-full p-0.5 cursor-pointer flex justify-end";
            lampToggle.innerHTML = '<div class="bg-white w-3 h-3 rounded-full"></div>';
        } else {
            lamp.innerText = "OFF";
            lamp.className = "text-[10px] text-slate-600 font-bold";
            // Desain Toggle saat OFF (Geser ke Kiri / justify-start)
            lampToggle.className = "w-8 h-4 bg-emerald-950 border border-emerald-900 rounded-full p-0.5 cursor-pointer flex justify-start";
            lampToggle.innerHTML = '<div class="bg-emerald-800 w-3 h-3 rounded-full"></div>';
        }

        // 5. Update Server Status Indicators
        document.getElementById('server-status-dot').className = "w-3 h-3 rounded-full bg-green-400 animate-pulse shadow-[0_0_10px_#4ade80]";
        document.getElementById('server-status-text').className = "text-green-400 glow-green";
        document.getElementById('server-status-text').innerText = "Online";

        // 6. Jalankan pembaruan Grafik
        // POTONGAN UBAH 4: Ubah data.timestamp menjadi variabel waktuLokal
        updateChart(waktuLokal, data.soil, data.ldr, data.water);

    } catch (error) {
        console.error("Gagal Fetch API:", error);
        // Jika server backend mati, ubah status indikator menjadi Offline
        document.getElementById('server-status-dot').className = "w-3 h-3 rounded-full bg-red-500";
        document.getElementById('server-status-text').className = "text-red-500";
        document.getElementById('server-status-text').innerText = "Offline";
    }
}

// Lakukan fetch data setiap 2 detik secara berkala
setInterval(getSensorData, 2000);

// Panggil sekali saat pertama kali web dibuka
window.onload = getSensorData;