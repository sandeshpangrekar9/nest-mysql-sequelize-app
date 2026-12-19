
import { Module } from '@nestjs/common';

import { FamilyDetailsController } from './family-details.controller.js';
import { FamilyDetailsService } from './family-details.service.js';

@Module({
  controllers: [FamilyDetailsController],
  providers: [FamilyDetailsService],
  exports: [FamilyDetailsService],
})
export class FamilyDetailsModule {}
