import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { Task } from './entities/task.entity';
import { randomUUID } from 'crypto';

@Injectable()
export class TasksService {
  // Nuestra "base de datos" en memoria
  private tasks: Task[] = [];

  findAll() {
    return this.tasks;
  }

  findOne(id: string) {
    const task = this.tasks.find((task) => task.id === id);
    if (!task) {
      throw new NotFoundException(`Tarea con el ID "${id}" no encontrada`);
    }
    return task;
  }

  create(createTaskDto: CreateTaskDto) {
    const newTask: Task = {
      id: randomUUID(), // Generamos un ID único
      ...createTaskDto,
      completed: false, // Por defecto, una tarea nueva no está completada
    };
    this.tasks.push(newTask);
    return newTask;
  }

  update(id: string, updateTaskDto: UpdateTaskDto) {
    const task = this.findOne(id); // Reutilizamos findOne para encontrar la tarea o lanzar error
    const updatedTask = Object.assign(task, updateTaskDto);
    this.tasks = this.tasks.map((t) => (t.id === id ? updatedTask : t));
    return updatedTask;
  }

  remove(id: string) {
    this.findOne(id); // Reutilizamos para verificar si existe
    this.tasks = this.tasks.filter((task) => task.id !== id);
    // No se devuelve contenido en un borrado exitoso (código 204)
  }
}
