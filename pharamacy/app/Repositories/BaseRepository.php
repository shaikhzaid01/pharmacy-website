<?php

namespace App\Repositories;

use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Model;

/**
 * Base repository providing common Eloquent data-access operations.
 *
 * @template TModel of Model
 */
abstract class BaseRepository
{
    /**
     * @return class-string<TModel>
     */
    abstract protected function model(): string;

    /**
     * @return Builder<TModel>
     */
    protected function query(): Builder
    {
        $modelClass = $this->model();

        return $modelClass::query();
    }

    /**
     * Escape SQL LIKE wildcard characters so user input is matched literally.
     */
    protected function escapeLike(string $value): string
    {
        return str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], $value);
    }

    /**
     * @return Collection<int, TModel>
     */
    public function all(): Collection
    {
        return $this->query()->get();
    }

    /**
     * @return TModel|null
     */
    public function find(int $id): ?Model
    {
        return $this->query()->find($id);
    }

    /**
     * @return TModel
     */
    public function findOrFail(int $id): Model
    {
        return $this->query()->findOrFail($id);
    }

    /**
     * @param  array<string, mixed>  $attributes
     * @return TModel
     */
    public function create(array $attributes): Model
    {
        return $this->query()->create($attributes);
    }

    /**
     * @param  array<string, mixed>  $attributes
     * @return TModel|null
     */
    public function update(int $id, array $attributes): ?Model
    {
        $record = $this->find($id);

        if ($record === null) {
            return null;
        }

        $record->update($attributes);

        return $record;
    }

    /**
     * @param  TModel  $model
     * @param  array<string, mixed>  $attributes
     * @return TModel
     */
    public function updateModel(Model $model, array $attributes): Model
    {
        $model->update($attributes);

        return $model;
    }

    public function delete(int $id): bool
    {
        $record = $this->find($id);

        return $record !== null ? (bool) $record->delete() : false;
    }

    /**
     * @param  TModel  $model
     */
    public function deleteModel(Model $model): bool
    {
        return (bool) $model->delete();
    }

    public function count(): int
    {
        return $this->query()->count();
    }

    /**
     * @return LengthAwarePaginator<int, TModel>
     */
    public function paginate(int $perPage = 25): LengthAwarePaginator
    {
        return $this->query()->paginate($perPage);
    }
}
