// Human-readable error messages are mapped from known codes only. Never echo
// browser exception text, URLs, file names or credentials into live regions.
const errors={
 invalid:['Invalid input. Check the values and try again.','Неверные данные. Проверьте значения и повторите.'],
 sourceMismatch:['The link belongs to a different source service. Select the matching provider or Auto.','Ссылка относится к другому сервису. Выберите соответствующий источник или автоопределение.'],
 qrTooLarge:['Too much data for a single QR code. Reduce the input or choose a lower error-correction level.','Данные не помещаются в один QR-код. Уменьшите объём или выберите меньший уровень коррекции ошибок.'],
 invalidCoordinates:['Invalid coordinates. Use latitude −90…90 and longitude −180…180.','Неверные координаты. Широта от −90 до 90, долгота от −180 до 180.'],
 invalidChecksum:['Invalid checksum. Use the digest format for the selected algorithm.','Неверная контрольная сумма. Используйте формат выбранного алгоритма.'],
 unsupported:['Unsupported format or operation.','Неподдерживаемый формат или операция.'],
 cancelled:['Cancelled.','Отменено.'],
 NotAllowedError:['Permission denied.','Нет разрешения.'],
 NotSupportedError:['This device or operation is not supported.','Устройство или операция не поддерживаются.'],
 NetworkError:['The device could not complete the operation; check tag capacity and connection.','Не удалось выполнить операцию; проверьте ёмкость метки и соединение.'],
 AbortError:['Cancelled.','Отменено.'],
 InvalidStateError:['The device or page is not ready.','Устройство или страница не готовы.'],
 SecurityError:['A secure context and permission are required.','Нужны защищённый контекст и разрешение.']
};
const fallback=['Error: invalid input, unsupported format, or operation failed.','Ошибка: неверные данные, неподдерживаемый формат или сбой операции.'];
export function errorMessage(error,language='en'){
 const key=Object.hasOwn(errors,error?.name)?error.name:error?.message;
 const pair=Object.hasOwn(errors,key)?errors[key]:fallback;return pair[language==='ru'?1:0];
}
const warnings={
 confirmRoute:['Confirm the origin, destination and stops. Travel options may differ.','Проверьте начало, назначение и остановки. Параметры маршрута могут отличаться.'],
 confirmPin:['Confirm the coordinates on the destination map.','Проверьте координаты на карте назначения.'],
 confirmText:['Confirm the address or place name; a search is not an exact pin.','Проверьте адрес или название места: поиск не является точной точкой.'],
 viewport:['A map viewport or provider ID is not a confirmed pin.','Область карты или ID провайдера не является подтверждённой точкой.'],
 expand:['Open the original link manually and paste expanded coordinates or address.','Откройте исходную ссылку вручную и вставьте полные координаты или адрес.']
};
export function navigationMessage(code,language='en'){return Object.hasOwn(warnings,code)?warnings[code][language==='ru'?1:0]:''}
