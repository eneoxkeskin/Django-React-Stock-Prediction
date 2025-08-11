import React, { useEffect, useState } from "react";
import axiosInstance from "../../axiosInstance";

export default function Dashboard() {
  const [serverErr, setServerErr] = useState("");
  const [ticker, setTicker] = useState("");
  const [predictLoading, setPredictLoading] = useState(false);
  const [predictErr, setPredictErr] = useState("");

  const [plot, setPlot] = useState("");
  const [m100, setMA100] = useState("");
  const [m200, setMA200] = useState("");
  const [prediction, setPrediction] = useState("");

  const [mse, setMSE] = useState(null);
  const [rmse, setRMSE] = useState(null);
  const [r2, setR2] = useState(null);

  useEffect(() => {
    axiosInstance
      .get("/protected-view/")
      .then(() => setServerErr(""))
      .catch((err) =>
        setServerErr(
          err?.response?.data?.detail ||
            err?.response?.statusText ||
            "Protected endpoint error"
        )
      );
  }, []);

  const buildPlotUrl = (img) => {
    const root = (import.meta.env.VITE_BACKEND_ROOT || "").replace(/\/+$/, "");
    if (!img) return "";
    if (/^https?:\/\//i.test(img)) return img; 
    if (img.startsWith("/")) return `${root}${img}`; 
    return `${root}/media/${img}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setPredictErr("");

  
    setPlot("");
    setMA100("");
    setMA200("");
    setPrediction("");
    setMSE(null);
    setRMSE(null);
    setR2(null);

    const symbol = ticker.trim().toUpperCase();
    if (!symbol) {
      setPredictErr("Please enter a ticker symbol (e.g., AAPL).");
      return;
    }

    try {
      setPredictLoading(true);
      const res = await axiosInstance.post("/predict/", { ticker: symbol });

 
      setPlot(buildPlotUrl(res.data?.plot_img));
      setMA100(buildPlotUrl(res.data?.plot_img_100dma));
      setMA200(buildPlotUrl(res.data?.plot_img_200dma));
      setPrediction(buildPlotUrl(res.data?.prediction_img));

      
      setMSE(
        typeof res.data?.mse === "number" ? res.data.mse : null
      );
      setRMSE(
        typeof res.data?.rmse === "number" ? res.data.rmse : null
      );
      setR2(typeof res.data?.r2 === "number" ? res.data.r2 : null);
    } catch (err) {
      setPredictErr(
        err?.response?.data?.detail ||
          err?.response?.data?.message ||
          "Prediction failed"
      );
    } finally {
      setPredictLoading(false);
    }
  };

  const hasMetrics = mse !== null || rmse !== null || r2 !== null;

  return (
    <main className="min-h-[calc(100vh-72px)] bg-gray-900 text-white px-4 py-8">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl font-bold text-center">Dashboard</h1>

    
        <section className="mt-6 bg-gray-800/90 rounded-xl p-4 md:p-6 shadow">
          <h2 className="text-xl font-semibold mb-4 text-center">
            Make a Prediction
          </h2>
          <form
            onSubmit={handleSubmit}
            className="flex flex-col sm:flex-row gap-3"
          >
            <input
              type="text"
              placeholder="Enter Stock Ticker (e.g., AAPL)"
              value={ticker}
              onChange={(e) => setTicker(e.target.value)}
              className="flex-1 rounded-lg bg-gray-900 border border-gray-700 px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              required
            />
            <button
              type="submit"
              disabled={predictLoading}
              className="rounded-lg bg-cyan-500 hover:bg-cyan-600 disabled:opacity-60 disabled:cursor-not-allowed px-5 py-2 font-medium transition"
            >
              {predictLoading ? "Predicting..." : "See Prediction"}
            </button>
          </form>

          {predictErr && (
            <p className="mt-3 text-sm text-red-400 bg-red-900/30 border border-red-800 rounded px-3 py-2">
              {predictErr}
            </p>
          )}
          {serverErr && (
            <p className="mt-2 text-sm text-amber-300">
              (Info) {serverErr}
            </p>
          )}
        </section>

     
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          {plot && (
            <div className="p-4 bg-gray-800/60 rounded-lg border border-gray-700">
              <img src={plot} alt="Closing Price" className="w-full rounded" />
              <p className="mt-2 text-sm text-gray-300 text-center">
                Closing Price
              </p>
            </div>
          )}
          {m100 && (
            <div className="p-4 bg-gray-800/60 rounded-lg border border-gray-700">
              <img src={m100} alt="100 DMA" className="w-full rounded" />
              <p className="mt-2 text-sm text-gray-300 text-center">100 DMA</p>
            </div>
          )}
          {m200 && (
            <div className="p-4 bg-gray-800/60 rounded-lg border border-gray-700">
              <img src={m200} alt="200 DMA" className="w-full rounded" />
              <p className="mt-2 text-sm text-gray-300 text-center">200 DMA</p>
            </div>
          )}
          {prediction && (
            <div className="p-4 bg-gray-800/60 rounded-lg border border-gray-700 md:col-span-2">
              <img src={prediction} alt="Prediction" className="w-full rounded" />
              <p className="mt-2 text-sm text-gray-300 text-center">
                Model Prediction
              </p>
            </div>
          )}
        </div>

     
        {hasMetrics && (
          <div className="mt-6 bg-gray-800/60 rounded-lg border border-gray-700 p-4">
            <h4 className="font-semibold mb-2">Metrics</h4>
            <ul className="text-sm text-gray-200 space-y-1">
              {mse !== null && <li>MSE: {mse}</li>}
              {rmse !== null && <li>RMSE: {rmse}</li>}
              {r2 !== null && <li>R²: {r2}</li>}
            </ul>
          </div>
        )}
      </div>
    </main>
  );
}
