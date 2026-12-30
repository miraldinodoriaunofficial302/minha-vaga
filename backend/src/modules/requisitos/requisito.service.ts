import { RequisitoRepository } from "./requisito.repository";
import type { Requisito } from "./requisito.type";

export class RequisitoService {
  private requisitoRepository = new RequisitoRepository();

  async create(requisitoData: Requisito) {
    return await this.requisitoRepository.create(requisitoData);
  }

  async update(requisitoId: number, requisito: string) {
    return await this.requisitoRepository.update(requisitoId, requisito);
  }

  async delete(requisitoId: number) {
    return await this.requisitoRepository.delete(requisitoId);
  }
}
