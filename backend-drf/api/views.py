
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.conf import settings

import os
import matplotlib.pyplot as plt
from sklearn.preprocessing import MinMaxScaler
from sklearn.metrics import mean_squared_error, r2_score
from keras.models import load_model

from datetime import datetime, timedelta
import yfinance as yf
import pandas as pd
import numpy as np

from .serializers import StockPredictionSerializer
from .utils import save_plot


class StockPredictionAPIView(APIView):
    def post(self, request):
       
        serializer = StockPredictionSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        ticker = serializer.validated_data["ticker"].strip().upper()

      
        try:
            end = datetime.now()
            start = end - timedelta(days=365 * 10)
            df = yf.download(
                ticker, start=start, end=end, auto_adjust=True, progress=False
            )
        except Exception as e:
            return Response(
                {"detail": f"Download failed: {e}"},
                status=status.HTTP_502_BAD_GATEWAY,
            )

        if df is None or df.empty:
            return Response(
                {"error": "No data found for the given ticker"},
                status=status.HTTP_404_NOT_FOUND,
            )

        df = df.reset_index()

 
        plt.switch_backend("Agg")
        plt.figure(figsize=(12, 5))
        plt.plot(df["Close"], label="Closing Price")
        plt.title(ticker)
        plt.xlabel("Days")
        plt.ylabel("Price")
        plt.legend()
        plot_main_filename = f"{ticker}_plot.png"
        _ = save_plot(plot_main_filename)

   
        ma100 = df["Close"].rolling(100, min_periods=1).mean()
        plt.figure(figsize=(12, 5))
        plt.plot(df["Close"], label="Closing Price")
        plt.plot(ma100, "r", label="100 DMA")
        plt.title(f"Closing price of {ticker}")
        plt.xlabel("Days")
        plt.ylabel("Close Price")
        plt.legend()
        plot_100_filename = f"{ticker}_100_dma.png"
        _ = save_plot(plot_100_filename)

   
        ma200 = df["Close"].rolling(200, min_periods=1).mean()
        plt.figure(figsize=(12, 5))
        plt.plot(df["Close"], label="Closing Price")
        plt.plot(ma100, "r", label="100 DMA")
        plt.plot(ma200, "g", label="200 DMA")
        plt.title(f"200 Days Moving-Average - {ticker}")
        plt.xlabel("Days")
        plt.ylabel("Price")
        plt.legend()
        plot_200_filename = f"{ticker}_200_dma.png"
        _ = save_plot(plot_200_filename)

     
        prediction_filename = None
        mse = rmse = r2 = None
        try:
        
            train = pd.DataFrame(df["Close"][0:int(len(df) * 0.7)])
            test = pd.DataFrame(df["Close"][int(len(df) * 0.7):])

            scaler = MinMaxScaler(feature_range=(0, 1))

      
            MODEL_PATH = os.path.join(settings.BASE_DIR, "stock_prediction_model.keras")
            model = load_model(MODEL_PATH)

            past_100 = train.tail(100)
            final_df = pd.concat([past_100, test], ignore_index=True)
            input_data = scaler.fit_transform(final_df)

            x_test, y_test = [], []
            for i in range(100, input_data.shape[0]):
                x_test.append(input_data[i - 100:i])
                y_test.append(input_data[i, 0])
            x_test = np.array(x_test)
            y_test = np.array(y_test)

            
            y_pred = model.predict(x_test)

          
            y_pred = scaler.inverse_transform(y_pred)
            y_test = scaler.inverse_transform(y_test.reshape(-1, 1))

           
            plt.figure(figsize=(12, 5))
            plt.plot(y_test, "r", label="Original Price")
            plt.plot(y_pred, "g", label="Predicted Price")
            plt.title(f"Prediction for - {ticker}")
            plt.xlabel("Days")
            plt.ylabel("Price")
            plt.legend()
            prediction_filename = f"{ticker}_prediction.png"
            _ = save_plot(prediction_filename)

          
            mse = float(mean_squared_error(y_test, y_pred))
            rmse = float(np.sqrt(mse))
            r2 = float(r2_score(y_test, y_pred))

        except Exception:
           
            prediction_filename = None
            mse = rmse = r2 = None

      
        return Response(
            {
                "Success": "Success",
                "plot_img": plot_main_filename,
                "plot_img_100dma": plot_100_filename,
                "plot_img_200dma": plot_200_filename,
                "prediction_img": prediction_filename,
                "mse": mse,
                "rmse": rmse,
                "r2": r2,
            },
            status=status.HTTP_200_OK,
        )
