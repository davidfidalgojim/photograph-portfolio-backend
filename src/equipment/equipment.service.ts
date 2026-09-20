import { Injectable, NotFoundException } from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';

import { Repository } from 'typeorm';

import { EquipmentEntity } from './equipment.entity';

import { CreateEquipmentDto } from './dto/create-equipment.dto';
import { UpdateEquipmentDto } from './dto/update-equipment.dto';

@Injectable()
export class EquipmentService {
  constructor(
    @InjectRepository(EquipmentEntity)
    private readonly equipmentRepository: Repository<EquipmentEntity>,
  ) {}

  async create(
    createEquipmentDto: CreateEquipmentDto,
  ): Promise<EquipmentEntity> {
    const equipment = this.equipmentRepository.create(createEquipmentDto);

    return this.equipmentRepository.save(equipment);
  }

  async findAll(): Promise<EquipmentEntity[]> {
    return this.equipmentRepository.find({
      order: {
        id: 'ASC',
      },
    });
  }

  async findOne(id: number): Promise<EquipmentEntity> {
    const equipment = await this.equipmentRepository.findOne({
      where: {
        id,
      },
    });

    if (!equipment) {
      throw new NotFoundException(
        `No se ha encontrado el equipo con id ${id}.`,
      );
    }

    return equipment;
  }

  async update(
    id: number,
    updateEquipmentDto: UpdateEquipmentDto,
  ): Promise<EquipmentEntity> {
    const equipment = await this.findOne(id);

    this.equipmentRepository.merge(equipment, updateEquipmentDto);

    return this.equipmentRepository.save(equipment);
  }

  async remove(id: number): Promise<void> {
    const equipment = await this.findOne(id);

    await this.equipmentRepository.remove(equipment);
  }
}
