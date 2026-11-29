import { Router } from 'express';
import authRouter from './auth';
import produitsRouter from './produits';
import fournisseursRouter from './fournisseurs';
import bonsCommandeRouter from './bonsCommande';
import mouvementsRouter from './mouvements';
import depotsRouter from './depots';
import alertesRouter from './alertes';
import rapportsRouter from './rapports';
import utilisateursRouter from './utilisateurs';
import avisRouter from './avis';
import litigesRouter from './litiges';
import commandesClientRouter from './commandesClient';

const apiRouter = Router();

apiRouter.use('/commandes-client', commandesClientRouter);
apiRouter.use('/auth', authRouter);
apiRouter.use('/produits', produitsRouter);
apiRouter.use('/fournisseurs', fournisseursRouter);
apiRouter.use('/bons-commande', bonsCommandeRouter);
apiRouter.use('/commandes', bonsCommandeRouter);
apiRouter.use('/mouvements', mouvementsRouter);
apiRouter.use('/depots', depotsRouter);
apiRouter.use('/alertes', alertesRouter);
apiRouter.use('/rapports', rapportsRouter);
apiRouter.use('/utilisateurs', utilisateursRouter);
apiRouter.use('/avis', avisRouter);
apiRouter.use('/litiges', litigesRouter);

export default apiRouter;
