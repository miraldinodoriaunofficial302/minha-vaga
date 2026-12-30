import { ContactoRepository } from "./contacto.repository";
import type { Contacto } from "./contacto.type";

export class ContactoService {
  private contactoRepository = new ContactoRepository();

  async create(contactoData: Contacto) {
    return await this.contactoRepository.create(contactoData);
  }

  async verificar(contactoId: number, verificado: boolean) {
    return await this.contactoRepository.verificar(contactoId, verificado);
  }

  async delete(contactoId: number) {
    return await this.contactoRepository.delete(contactoId);
  }
}
