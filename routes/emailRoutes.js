import { Router } from 'express';
import { methodNotAllowed, sendEmail } from '../controllers/emailController.js';

const router = Router();

router.post('/send-email', sendEmail);
router.all('/send-email', methodNotAllowed);

export default router;
