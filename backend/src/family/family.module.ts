import { Module } from "@nestjs/common";
import { FamilyController } from "./family.controller";
import { FamilyService } from "./family.service";
import { PlayersService } from "../players/players.service";

@Module({
  controllers: [FamilyController],
  providers: [FamilyService, PlayersService],
})
export class FamilyModule {}
