# ХакАфиша

[Афиша](https://anatoly-sobolev.github.io/hack-afisha/) · [В Омске](https://anatoly-sobolev.github.io/hack-afisha/#omsk) · [Календарь](https://anatoly-sobolev.github.io/hack-afisha/#calendar) · [Архив](https://anatoly-sobolev.github.io/hack-afisha/#archive)

Студенческая подборка для команд ОмГТУ. В карточках есть размер команды, сроки по Омску, награды, условия участия из России и ссылки на первоисточники. Поддерживаются избранное в браузере, поиск, фильтры, тёмная тема и экспорт контрольных дат в iCalendar.

## Как отбираются события

Сначала идут командные мероприятия с онлайн-участием до финала включительно, затем очные в Омске. Для практики есть дополнительные игры и олимпиады. Обязательные поездки в другие города исключены из афиши и календаря. География организаторов и место участия фильтруются отдельно. Получение приза и оплата взноса могут зависеть от конкретного платёжного сервиса.

Приоритет получают события, где правила подтверждают команду вуза, зачёт университета или указание вуза в дипломе. Одного поля для места учёбы в личной анкете недостаточно. Внутри каждой группы сначала идут международные соревнования, затем всероссийские, далее джемы сообщества. При равном приоритете выше ближайший срок. Решение о признании результата принимает факультет.

## Обновление

1. Сверьте сведения с первоисточниками в [events.js](events.js). Проверьте ограничения по стране, возрасту, формату, составу команды, а также условия выдачи дипломов и призов.
2. Обновите записи и дату проверки `checked`. Для новой записи нужен уникальный `id` и снимок `assets/<id>.jpg`; для существующей тематической иллюстрации можно указать `image` с именем файла без расширения. Добавляйте в `links` только проверенные ссылки. Текст вставляется в HTML, используйте доверенные данные без разметки.
3. В `when` укажите ближайшую контрольную дату в формате `YYYY-MM-DDTHH:mm` по Омску (UTC+6) или день без времени. Если известен только месяц, заполните `month` и задайте `end` последним днём показа. Для подтверждённого участия от вуза заполните `uni` и `proof`.
4. Для российских событий заполните `place` городом организатора или значением «Россия». Для очного формата укажите город в `city`. Если все этапы можно пройти и онлайн, укажите также `alsoOnline: true`. Без `city` событие считается дистанционным. Для дополнительных заданий используйте `practice: true`.
5. Откройте [index.html](index.html) в браузере для проверки. GitHub Pages публикует корень ветки `main`. Сборка не требуется.

Новые события добавляются вручную. Сохраняйте записи прошлых выпусков и их фотографии. Для следующего сезона создавайте новую запись со своим `id`. Если известна дата окончания соревнования, укажите её в `end`: карточка останется в афише после закрытия заявок и будет помечена соответствующим статусом. Без `end` карточка уходит в архив по контрольной дате. Для предварительных условий используйте `admissionUnknown: true`, чтобы не обещать открытый набор. Архив обновляется даже на открытой странице. Избранное остаётся в локальном хранилище браузера.

## Иллюстрации и шрифты

Панорама обложки создана с помощью OpenAI ImageGen. Тематические фотографии загружены с [Unsplash](https://unsplash.com/license) и не являются репортажами с перечисленных событий. [Manrope](https://github.com/google/fonts/tree/main/ofl/manrope) распространяется по [SIL Open Font License](assets/OFL.txt).

- [comap.jpg](https://images.unsplash.com/photo-1531482615713-2afd69097998?w=1000&q=85&fit=crop&fm=jpg)
- [kuzbass.jpg](https://images.unsplash.com/photo-1587440871875-191322ee64b0?w=1000&q=85&fit=crop&fm=jpg)
- [varenye.jpg](https://images.unsplash.com/photo-1511512578047-dfb367046420?w=1000&q=85&fit=crop&fm=jpg)
- [geometry.jpg](https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=1000&q=85&fit=crop&fm=jpg)
- [engineering.jpg](https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=1000&q=85&fit=crop&fm=jpg)
- [campgo.jpg](https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=1000&q=85&fit=crop&fm=jpg)
- [itmo.jpg](https://images.unsplash.com/photo-1552664730-d307ca884978?w=1000&q=85&fit=crop&fm=jpg)
- [codenrock.jpg](https://images.unsplash.com/photo-1477601263568-180e2c6d046e?w=1000&q=85&fit=crop&fm=jpg)
- [hse.jpg](https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=1000&q=85&fit=crop&fm=jpg)
- [stankin.jpg](https://images.unsplash.com/photo-1556761175-b413da4baf72?w=1000&q=85&fit=crop&fm=jpg)
- [arena.jpg](https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=1000&q=85&fit=crop&fm=jpg)
- [forestry.jpg](https://images.unsplash.com/photo-1473448912268-2022ce9509d8?w=1000&q=85&fit=crop&fm=jpg)
- [marathon.jpg](https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=1000&q=85&fit=crop&fm=jpg)
- [ice.jpg](https://images.unsplash.com/photo-1454496522488-7a8e488e8606?w=1000&q=85&fit=crop&fm=jpg)
- [x5.jpg](https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1000&q=85&fit=crop&fm=jpg)
- [factory.jpg](https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=1000&q=85&fit=crop&fm=jpg)
- [genesis.jpg](https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1000&q=85&fit=crop&fm=jpg)
- [ultimate.jpg](https://images.unsplash.com/photo-1511882150382-421056c89033?w=1000&q=85&fit=crop&fm=jpg)
- [mandarin.jpg](https://images.unsplash.com/photo-1535223289827-42f1e9919769?w=1000&q=85&fit=crop&fm=jpg)
- [pashtet.jpg](https://images.unsplash.com/photo-1531297484001-80022131f5a1?w=1000&q=85&fit=crop&fm=jpg)
- [liga.jpg](https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?w=1000&q=85&fit=crop&fm=jpg)
- [varwin.jpg](https://images.unsplash.com/photo-1593508512255-86ab42a8e620?w=1000&q=85&fit=crop&fm=jpg)
- [rawstrix.jpg](https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=1000&q=85&fit=crop&fm=jpg)
