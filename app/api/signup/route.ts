import type { NextRequest } from 'next/server';
import { LeadController } from '@/server/controllers/lead.controller';
import { LeadRepository } from '@/server/repositories/lead.repository';
import { LeadService } from '@/server/services/lead.service';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const controller = new LeadController(new LeadService(new LeadRepository()));

export async function POST(req: NextRequest) {
  return controller.submitLead(req);
}
