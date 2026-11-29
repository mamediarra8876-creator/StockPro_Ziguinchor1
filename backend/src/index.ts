import app from './app';
import { startAlerteCronJob } from './services/alerteService';

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`🚀 StockPro API running on port ${PORT}`);
  startAlerteCronJob();
});
