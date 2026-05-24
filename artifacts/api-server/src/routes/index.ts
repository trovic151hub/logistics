import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import usersRouter from "./users";
import deliveriesRouter from "./deliveries";
import ridersRouter from "./riders";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(usersRouter);
router.use(deliveriesRouter);
router.use(ridersRouter);

export default router;
